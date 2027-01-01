import { BadGatewayException, Injectable, InternalServerErrorException } from '@nestjs/common';

// API-Football : effectif (l'offre gratuite bloque les matchs de la saison en cours)
const BENFICA_TEAM_ID = 211;
const BASE_URL = 'https://v3.football.api-sports.io';

// Football-Data.org : matchs et résultats
const FD_BENFICA_TEAM_ID = 1903;
const FD_BASE_URL = 'https://api.football-data.org/v4';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

interface CacheEntry {
  expires: number;
  data: unknown;
}

@Injectable()
export class FootballService {
  private readonly cache = new Map<string, CacheEntry>();

  async upcoming() {
    return (await this.fetchMatches('SCHEDULED')).map(mapMatch);
  }

  async results() {
    // Le plus récent en premier
    return (await this.fetchMatches('FINISHED')).map(mapMatch).reverse();
  }

  async squad() {
    const [entry] = await this.fetchApi<any[]>(`/players/squads?team=${BENFICA_TEAM_ID}`, 24 * HOUR);
    return (entry?.players ?? []).map((p: any) => ({
      id: p.id,
      name: p.name,
      age: p.age,
      number: p.number,
      position: p.position,
      photo: p.photo,
    }));
  }

  private async fetchMatches(status: 'SCHEDULED' | 'FINISHED'): Promise<any[]> {
    const path = `/teams/${FD_BENFICA_TEAM_ID}/matches?status=${status}&limit=10`;
    const cached = this.cache.get(path);
    if (cached && cached.expires > Date.now()) {
      return cached.data as any[];
    }

    const apiKey = process.env.FOOTBALL_DATA_KEY;
    if (!apiKey) {
      throw new InternalServerErrorException('FOOTBALL_DATA_KEY non définie');
    }

    const res = await fetch(`${FD_BASE_URL}${path}`, {
      headers: { 'X-Auth-Token': apiKey },
    });
    if (!res.ok) {
      throw new BadGatewayException(`Football-Data.org a répondu ${res.status}`);
    }

    const { matches } = (await res.json()) as { matches: any[] };
    this.cache.set(path, { expires: Date.now() + 30 * MINUTE, data: matches });
    return matches;
  }

  private async fetchApi<T>(path: string, ttlMs: number): Promise<T> {
    const cached = this.cache.get(path);
    if (cached && cached.expires > Date.now()) {
      return cached.data as T;
    }

    const apiKey = process.env.API_FOOTBALL_KEY;
    if (!apiKey) {
      throw new InternalServerErrorException('API_FOOTBALL_KEY non définie');
    }

    const res = await fetch(`${BASE_URL}${path}`, {
      headers: { 'x-apisports-key': apiKey },
    });
    if (!res.ok) {
      throw new BadGatewayException(`API-Football a répondu ${res.status}`);
    }

    const body = (await res.json()) as { response: T; errors?: unknown };
    if (body.errors && (Array.isArray(body.errors) ? body.errors.length : Object.keys(body.errors).length)) {
      throw new BadGatewayException(`Erreur API-Football : ${JSON.stringify(body.errors)}`);
    }

    this.cache.set(path, { expires: Date.now() + ttlMs, data: body.response });
    return body.response;
  }
}

function mapMatch(m: any) {
  return {
    id: m.id,
    date: m.utcDate,
    status: m.status, // SCHEDULED = heure pas encore fixée, TIMED = heure confirmée
    league: m.competition.name,
    home: { name: m.homeTeam.shortName ?? m.homeTeam.name, logo: m.homeTeam.crest },
    away: { name: m.awayTeam.shortName ?? m.awayTeam.name, logo: m.awayTeam.crest },
    score: { home: m.score.fullTime.home, away: m.score.fullTime.away },
  };
}
