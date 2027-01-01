import { Module } from '@nestjs/common';
import { FootballModule } from './football/football.module.js';

@Module({
  imports: [FootballModule],
})
export class AppModule {}
