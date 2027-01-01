# App Benfica

Frontend Angular (PWA) + backend NestJS, lancés avec Docker.

## Installation

1. Copier `.env.example` en `.env` et renseigner `API_FOOTBALL_KEY` (effectif, dashboard.api-football.com) et `FOOTBALL_DATA_KEY` (matchs, football-data.org).
2. Lancer les conteneurs :

```bash
docker compose up --build
```

3. Ouvrir http://localhost:8080

## Mise en ligne (Vercel)

Le fichier `vercel.json` publie le frontend et le backend dans un seul projet. Importer le dépôt GitHub dans Vercel (dossier racine du dépôt), puis ajouter `API_FOOTBALL_KEY` et `FOOTBALL_DATA_KEY` dans les variables d'environnement du projet.

## Endpoints du backend

- `GET /api/fixtures/upcoming` : 10 prochains matchs
- `GET /api/fixtures/results` : 10 derniers résultats
- `GET /api/squad` : effectif

Les réponses sont mises en cache en mémoire (30 min pour les matchs, 24 h pour l'effectif) afin de limiter les appels aux API gratuites (API-Football : 100 requêtes/jour, Football-Data.org : 10 requêtes/minute).
