import { BaseProvider } from './BaseProvider.js';
import { MetricOrigin, TeamStats } from '../../types/index.js';

export class xGProvider extends BaseProvider {
  constructor() {
    super(
      'understat_xg_feed',
      'Understat / Competition Advanced xG Analytics Engine',
      'XG',
      'Cálculo de xG a partir de promedios de conversión y goles anotados/concedidos por partido en la competición'
    );
  }

  public getXGData(homeTeam: string, awayTeam: string, homeStats?: TeamStats, awayStats?: TeamStats): { homeXG: number; awayXG: number; origin: MetricOrigin } {
    if (homeStats && awayStats && homeStats.xGFor > 0 && awayStats.xGFor > 0) {
      this.setStatus('ACTIVE', 95);
      return {
        homeXG: homeStats.xGFor,
        awayXG: awayStats.xGFor,
        origin: 'CALCULATED_STAT'
      };
    }

    this.setStatus('FALLBACK', 0);
    return {
      homeXG: 0,
      awayXG: 0,
      origin: 'UNAVAILABLE'
    };
  }
}

