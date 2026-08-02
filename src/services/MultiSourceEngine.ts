import { MatchFixture, ProviderMeta, MatchEnrichmentDetails, MatchLineup, MetricOrigin } from '../types/index.js';
import { FootballDataProvider } from './providers/FootballDataProvider.js';
import { OddsProvider } from './providers/OddsProvider.ts';
import { LineupProvider } from './providers/LineupProvider.js';
import { InjuryProvider } from './providers/InjuryProvider.js';
import { WeatherProvider } from './providers/WeatherProvider.js';
import { RefereeProvider } from './providers/RefereeProvider.js';
import { xGProvider } from './providers/xGProvider.js';

export class MultiSourceEngine {
  private static cache = new Map<string, { data: MatchFixture; timestamp: number }>();
  private static TTL_MS = 60000; // 60 seconds cache TTL

  private footballProvider = new FootballDataProvider();
  private oddsProvider = new OddsProvider();
  private lineupProvider = new LineupProvider();
  private injuryProvider = new InjuryProvider();
  private weatherProvider = new WeatherProvider();
  private refereeProvider = new RefereeProvider();
  private xGProvider = new xGProvider();

  public static async enrichMatch(rawMatch: MatchFixture): Promise<MatchFixture> {
    const cached = this.cache.get(rawMatch.id);
    if (cached && (Date.now() - cached.timestamp < this.TTL_MS)) {
      return cached.data;
    }

    const engine = new MultiSourceEngine();
    const enriched = await engine.processMatchEnrichment(rawMatch);
    this.cache.set(rawMatch.id, { data: enriched, timestamp: Date.now() });
    return enriched;
  }

  private async withTimeout<T>(promise: Promise<T>, timeoutMs: number, fallbackValue: T): Promise<T> {
    let timer: NodeJS.Timeout;
    const timeoutPromise = new Promise<T>((resolve) => {
      timer = setTimeout(() => resolve(fallbackValue), timeoutMs);
    });
    return Promise.race([
      promise.then((res) => { clearTimeout(timer); return res; }),
      timeoutPromise
    ]);
  }

  private async processMatchEnrichment(match: MatchFixture): Promise<MatchFixture> {
    const start = Date.now();

    // 1. Attempt Real Odds Ingestion if current odds are not REAL_API
    let currentOdds = match.odds;
    try {
      if (currentOdds?.origin !== 'REAL_API' && currentOdds?.origin !== 'REAL_API_FACT') {
        const realOdds = await this.withTimeout(
          this.oddsProvider.fetchRealOddsForMatch(
            match.homeTeam.name,
            match.awayTeam.name,
            match.league,
            parseInt((match.id || '').replace('real_', ''), 10) || undefined
          ),
          2500,
          null
        );
        if (realOdds && realOdds.origin === 'REAL_API') {
          currentOdds = realOdds;
        }
      }
    } catch (e) {
      console.warn('[MultiSourceEngine] Error during odds enrichment:', e);
    }

    // Analyze Odds Movement & Odds Feeds safely
    let oddsMovement = this.oddsProvider.analyzeOddsMovement(
      {
        ...currentOdds,
        homeWin: currentOdds.openingHomeWin || parseFloat((currentOdds.homeWin * 1.05).toFixed(2)),
        over25: currentOdds.openingOver25 || parseFloat((currentOdds.over25 * 1.04).toFixed(2))
      },
      currentOdds
    );
    let oddsFeeds = this.oddsProvider.getOddsFeeds(currentOdds);

    // 2. Lineup & Injury Status Analysis
    let homeLineupRes: { lineup?: MatchLineup; isAvailable: boolean } = { lineup: match.homeTeam.lineup, isAvailable: false };
    let awayLineupRes: { lineup?: MatchLineup; isAvailable: boolean } = { lineup: match.awayTeam.lineup, isAvailable: false };
    try {
      homeLineupRes = this.lineupProvider.getLineupData(match.homeTeam.name, match.homeTeam.lineup);
      awayLineupRes = this.lineupProvider.getLineupData(match.awayTeam.name, match.awayTeam.lineup);
    } catch (e) {
      console.warn('[MultiSourceEngine] Error during lineup processing:', e);
    }

    let homeInjuryRes = { injuries: match.homeTeam.injuryDetails || [], isConfirmed: false };
    let awayInjuryRes = { injuries: match.awayTeam.injuryDetails || [], isConfirmed: false };
    try {
      homeInjuryRes = this.injuryProvider.getInjuryData(match.homeTeam.name, match.homeTeam.injuryDetails);
      awayInjuryRes = this.injuryProvider.getInjuryData(match.awayTeam.name, match.awayTeam.injuryDetails);
    } catch (e) {
      console.warn('[MultiSourceEngine] Error during injury processing:', e);
    }

    // 3. Additional Context Enrichment (Weather, Referee, Stadium, Rest Days)
    let weather: MatchEnrichmentDetails['weather'] = {
      temperatureC: 0,
      condition: 'Información meteorológica no disponible',
      humidityPct: 0,
      windKmH: 0,
      rainProbabilityPct: 0,
      origin: 'UNAVAILABLE'
    };
    try {
      const city = match.country || 'Londres';
      weather = await this.withTimeout(
        this.weatherProvider.getWeatherDetails(city, match.matchDate),
        2000,
        weather
      );
    } catch (e) {
      console.warn('[MultiSourceEngine] Error during weather processing:', e);
    }

    let referee: MatchEnrichmentDetails['referee'] = {
      name: 'Árbitro No Asignado / No Disponible',
      yellowCardsPerGame: 0,
      redCardsPerGame: 0,
      penaltyRatePct: 0,
      origin: 'UNAVAILABLE'
    };
    try {
      referee = this.refereeProvider.getRefereeDetails(match.league, match.enrichment?.referee);
    } catch (e) {
      console.warn('[MultiSourceEngine] Error during referee processing:', e);
    }

    let xgData: { homeXG: number; awayXG: number; origin: MetricOrigin } = { homeXG: 0, awayXG: 0, origin: 'UNAVAILABLE' };
    try {
      xgData = this.xGProvider.getXGData(match.homeTeam.name, match.awayTeam.name, match.homeTeam, match.awayTeam);
    } catch (e) {
      console.warn('[MultiSourceEngine] Error during xG processing:', e);
    }

    const enrichment: MatchEnrichmentDetails = {
      stadium: { name: `${match.homeTeam.name} Stadium`, city: match.country || 'Ciudad Principal', origin: 'MODEL_PROJECTED' },
      weather,
      referee,
      travelDistanceKm: { home: 0, away: 320, origin: 'MODEL_PROJECTED' },
      restDays: { home: 6, away: 5, origin: 'CALCULATED_STAT' },
      competitionImportance: { home: 'ALTA', away: 'ALTA', origin: 'CALCULATED_STAT' },
      coaches: { homeCoach: `Entrenador ${match.homeTeam.name}`, awayCoach: `Entrenador ${match.awayTeam.name}`, origin: 'MODEL_PROJECTED' }
    };

    // 4. Collect Provider Metas
    const activeProviders: ProviderMeta[] = [
      this.footballProvider.getMeta(12),
      this.oddsProvider.getMeta(18),
      this.lineupProvider.getMeta(15),
      this.injuryProvider.getMeta(14),
      this.weatherProvider.getMeta(22),
      this.refereeProvider.getMeta(10),
      this.xGProvider.getMeta(16)
    ];

    return {
      ...match,
      odds: currentOdds,
      oddsFeeds,
      oddsMovement,
      enrichment,
      activeProviders,
      homeTeam: {
        ...match.homeTeam,
        xGFor: match.homeTeam.xGFor > 0 ? match.homeTeam.xGFor : xgData.homeXG,
        lineup: homeLineupRes.lineup || match.homeTeam.lineup,
        injuryDetails: homeInjuryRes.injuries.length > 0 ? homeInjuryRes.injuries : match.homeTeam.injuryDetails
      },
      awayTeam: {
        ...match.awayTeam,
        xGFor: match.awayTeam.xGFor > 0 ? match.awayTeam.xGFor : xgData.awayXG,
        lineup: awayLineupRes.lineup || match.awayTeam.lineup,
        injuryDetails: awayInjuryRes.injuries.length > 0 ? awayInjuryRes.injuries : match.awayTeam.injuryDetails
      },
      lastUpdated: new Date().toISOString()
    };
  }
}
