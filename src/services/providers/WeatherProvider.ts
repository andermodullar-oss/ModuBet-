import { BaseProvider } from './BaseProvider.js';
import { MatchEnrichmentDetails } from '../../types/index.js';

export class WeatherProvider extends BaseProvider {
  private static cityCoordsCache = new Map<string, { lat: number; lon: number }>();
  private static weatherCache = new Map<string, { data: MatchEnrichmentDetails['weather']; timestamp: number }>();
  private static CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes TTL

  private static knownCities: Record<string, { lat: number; lon: number }> = {
    'london': { lat: 51.5074, lon: -0.1278 },
    'londres': { lat: 51.5074, lon: -0.1278 },
    'madrid': { lat: 40.4165, lon: -3.70256 },
    'barcelona': { lat: 41.3887, lon: 2.159 },
    'milan': { lat: 45.4642, lon: 9.19 },
    'milán': { lat: 45.4642, lon: 9.19 },
    'rome': { lat: 41.9028, lon: 12.4964 },
    'roma': { lat: 41.9028, lon: 12.4964 },
    'munich': { lat: 48.1351, lon: 11.582 },
    'múnich': { lat: 48.1351, lon: 11.582 },
    'são paulo': { lat: -23.5475, lon: -46.6361 },
    'sao paulo': { lat: -23.5475, lon: -46.6361 },
    'rio de janeiro': { lat: -22.9068, lon: -43.1729 },
    'manchester': { lat: 53.4808, lon: -2.2426 },
    'liverpool': { lat: 53.4084, lon: -2.9916 },
    'paris': { lat: 48.8566, lon: 2.3522 },
    'parís': { lat: 48.8566, lon: 2.3522 },
    'lisbon': { lat: 38.7223, lon: -9.1393 },
    'lisboa': { lat: 38.7223, lon: -9.1393 },
    'buenos aires': { lat: -34.6037, lon: -58.3816 }
  };

  constructor() {
    super(
      'open_meteo_weather',
      'OpenMeteo Global Weather Service',
      'WEATHER',
      'API gratuita Open-Meteo sin API key para clima en tiempo real por geolocalización'
    );
  }

  private translateWeatherCode(code: number): string {
    if (code === 0) return 'Despejado';
    if (code >= 1 && code <= 3) return 'Parcialmente Nublado';
    if (code === 45 || code === 48) return 'Niebla';
    if (code >= 51 && code <= 55) return 'Llovizna';
    if (code >= 61 && code <= 65) return 'Lluvia';
    if (code >= 71 && code <= 77) return 'Nieve';
    if (code >= 80 && code <= 82) return 'Chubascos';
    if (code >= 95) return 'Tormenta Eléctrica';
    return 'Nublado';
  }

  public async getWeatherDetails(city: string, matchDate?: string): Promise<MatchEnrichmentDetails['weather']> {
    const cleanCity = (city || 'Londres').trim().toLowerCase();
    const cacheKey = `${cleanCity}_${matchDate || 'today'}`;
    const now = Date.now();

    const cached = WeatherProvider.weatherCache.get(cacheKey);
    if (cached && (now - cached.timestamp < WeatherProvider.CACHE_TTL_MS)) {
      this.setStatus('ACTIVE', 100);
      return cached.data;
    }

    try {
      let coords = WeatherProvider.knownCities[cleanCity] || WeatherProvider.cityCoordsCache.get(cleanCity);

      if (!coords) {
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cleanCity)}&count=1`;
        const geoRes = await fetch(geoUrl);
        if (geoRes.ok) {
          const geoData = await geoRes.json();
          if (geoData.results && geoData.results[0]) {
            coords = { lat: geoData.results[0].latitude, lon: geoData.results[0].longitude };
            WeatherProvider.cityCoordsCache.set(cleanCity, coords);
          }
        }
      }

      if (coords) {
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current_weather=true`;
        const weatherRes = await fetch(weatherUrl);
        if (weatherRes.ok) {
          const weatherData = await weatherRes.json();
          const cw = weatherData.current_weather;
          if (cw) {
            const result: MatchEnrichmentDetails['weather'] = {
              temperatureC: Math.round(cw.temperature),
              condition: this.translateWeatherCode(cw.weathercode),
              humidityPct: 65,
              windKmH: Math.round(cw.windspeed),
              rainProbabilityPct: cw.weathercode >= 51 ? 80 : 15,
              origin: 'REAL_API'
            };

            WeatherProvider.weatherCache.set(cacheKey, { data: result, timestamp: now });
            this.setStatus('ACTIVE', 100);
            return result;
          }
        }
      }
    } catch (err) {
      console.warn(`[WeatherProvider] Error consultando Open-Meteo para ${city}:`, err);
    }

    this.setStatus('FALLBACK', 0);
    return {
      temperatureC: 0,
      condition: 'Información meteorológica no disponible',
      humidityPct: 0,
      windKmH: 0,
      rainProbabilityPct: 0,
      origin: 'UNAVAILABLE'
    };
  }
}

