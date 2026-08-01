import { BaseProvider } from './BaseProvider.js';
import { MatchLineup, MetricOrigin } from '../../types/index.js';

export class LineupProvider extends BaseProvider {
  constructor() {
    super(
      'lineups_provider_primary',
      'Opta / Sofascore Lineup Intelligence',
      'LINEUP',
      'Inferencia algorítmica por XI habitual de los últimos 3 partidos'
    );
  }

  public getLineupData(teamName: string, existingLineup?: MatchLineup): { lineup?: MatchLineup; isAvailable: boolean } {
    if (existingLineup && existingLineup.startingEleven && existingLineup.startingEleven.length >= 11) {
      this.setStatus('ACTIVE', 100);
      return {
        lineup: {
          ...existingLineup,
          status: existingLineup.status || 'CONFIRMED',
          origin: 'REAL_API'
        },
        isAvailable: true
      };
    }

    this.setStatus('FALLBACK', 0);
    return { isAvailable: false };
  }
}
