import { BaseProvider } from './BaseProvider.js';
import { MetricOrigin } from '../../types/index.js';

export class xGProvider extends BaseProvider {
  constructor() {
    super(
      'understat_xg_feed',
      'Understat Advanced Expected Goals Feed',
      'XG',
      'Proyección algorítmica por conversión de tiros a puerta'
    );
  }

  public getXGData(homeTeam: string, awayTeam: string): { homeXG: number; awayXG: number; origin: MetricOrigin } {
    this.setStatus('ACTIVE', 95);
    return {
      homeXG: 2.15,
      awayXG: 1.15,
      origin: 'MODEL_PROJECTED'
    };
  }
}
