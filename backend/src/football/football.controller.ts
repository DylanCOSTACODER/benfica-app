import { Controller, Get, Header, Inject } from '@nestjs/common';
import { FootballService } from './football.service.js';

// Cache partagé du CDN (Vercel) : économise le quota des API gratuites.
// Le navigateur, lui, redemande toujours la version à jour.
const CACHE_30_MIN = 'public, max-age=0, s-maxage=1800';
const CACHE_24_H = 'public, max-age=0, s-maxage=86400';

@Controller()
export class FootballController {
  constructor(@Inject(FootballService) private readonly football: FootballService) {}

  @Get('fixtures/upcoming')
  @Header('Cache-Control', CACHE_30_MIN)
  upcoming() {
    return this.football.upcoming();
  }

  @Get('fixtures/results')
  @Header('Cache-Control', CACHE_30_MIN)
  results() {
    return this.football.results();
  }

  @Get('squad')
  @Header('Cache-Control', CACHE_24_H)
  squad() {
    return this.football.squad();
  }
}
