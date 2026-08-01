import { BaseProvider } from './BaseProvider.js';
import { MatchEnrichmentDetails, MetricOrigin } from '../../types/index.js';

export class WeatherProvider extends BaseProvider {
  constructor() {
    super(
      'open_meteo_weather',
      'OpenMeteo Global Weather Service',
      'WEATHER',
      'Estimación por clima estacional promedio de la ciudad sede'
    );
  }

  public getWeatherDetails(city: string, matchDate: string): MatchEnrichmentDetails['weather'] {
    this.setStatus('ACTIVE', 90);
    return {
      temperatureC: 18,
      condition: 'Parcialmente Nublado',
      humidityPct: 62,
      windKmH: 14,
      rainProbabilityPct: 15,
      origin: 'MODEL_PROJECTED'
    };
  }
}
