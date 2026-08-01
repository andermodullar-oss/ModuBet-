import { BaseProvider } from './BaseProvider.js';
import { MatchEnrichmentDetails } from '../../types/index.js';

export class RefereeProvider extends BaseProvider {
  constructor() {
    super(
      'referee_discipline_db',
      'Whoscored Referee & Disciplinary Hub',
      'REFEREE',
      'Media disciplinaria de la liga'
    );
  }

  public getRefereeDetails(leagueName: string): MatchEnrichmentDetails['referee'] {
    this.setStatus('ACTIVE', 85);
    return {
      name: 'Michael Oliver',
      yellowCardsPerGame: 3.8,
      redCardsPerGame: 0.18,
      penaltyRatePct: 22,
      origin: 'MODEL_PROJECTED'
    };
  }
}
