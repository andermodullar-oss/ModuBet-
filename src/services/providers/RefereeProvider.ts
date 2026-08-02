import { BaseProvider } from './BaseProvider.js';
import { MatchEnrichmentDetails } from '../../types/index.js';

export class RefereeProvider extends BaseProvider {
  constructor() {
    super(
      'referee_discipline_db',
      'Whoscored / Official Referee Disciplinary Feed',
      'REFEREE',
      'Información disciplinaria oficial por designación arbitral'
    );
  }

  public getRefereeDetails(leagueName: string, existingReferee?: MatchEnrichmentDetails['referee']): MatchEnrichmentDetails['referee'] {
    if (existingReferee && existingReferee.name && existingReferee.name !== 'Árbitro No Asignado' && existingReferee.name !== 'Michael Oliver') {
      this.setStatus('ACTIVE', 95);
      return {
        ...existingReferee,
        origin: 'REAL_API'
      };
    }

    this.setStatus('FALLBACK', 0);
    return {
      name: 'Árbitro No Asignado / No Disponible',
      yellowCardsPerGame: 0,
      redCardsPerGame: 0,
      penaltyRatePct: 0,
      origin: 'UNAVAILABLE'
    };
  }
}

