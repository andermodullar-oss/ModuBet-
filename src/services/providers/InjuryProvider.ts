import { BaseProvider } from './BaseProvider.js';
import { DetailedInjury, MetricOrigin } from '../../types/index.js';

export class InjuryProvider extends BaseProvider {
  constructor() {
    super(
      'injury_medical_reports',
      'Transfermarkt / Medical Intelligence API',
      'INJURY',
      'Notificación de estado médico no disponible (0/15 en DQI)'
    );
  }

  public getInjuryData(teamName: string, injuries?: DetailedInjury[]): { injuries: DetailedInjury[]; isConfirmed: boolean } {
    if (injuries && injuries.length > 0) {
      this.setStatus('ACTIVE', 95);
      return {
        injuries: injuries.map(inj => ({ ...inj, origin: 'REAL_API' as MetricOrigin })),
        isConfirmed: true
      };
    }

    this.setStatus('FALLBACK', 0);
    return { injuries: [], isConfirmed: false };
  }
}
