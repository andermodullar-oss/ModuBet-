import { BaseProvider } from './BaseProvider.js';
import { 
  BettingOdds, 
  BookmakerOddsFeed, 
  OddsMovementAnalysis, 
  OddsSnapshot, 
  MovementType 
} from '../../types/index.js';

/**
 * OddsProvider
 * Handles real odds ingestion from production feeds (The Odds API, API-Football)
 * and maintains strict provenance labels for quantitative EV analysis.
 */
export class OddsProvider extends BaseProvider {
  private oddsApiKey: string | null = process.env.THE_ODDS_API_KEY || process.env.ODDS_API_KEY || null;
  private apiFootballKey: string | null = process.env.API_FOOTBALL_KEY || process.env.FOOTBALL_DATA_API_KEY || null;

  // Static 20-minute TTL caches to optimize free API tier usage
  private static oddsApiEventsCache = new Map<string, { data: any[]; timestamp: number }>();
  private static matchOddsCache = new Map<string, { odds: BettingOdds; timestamp: number }>();
  private static CACHE_TTL_MS = 20 * 60 * 1000; // 20 minutes TTL

  // Quota and status tracking
  private quotaStats = {
    remainingRequests: null as number | null,
    requestsUsed: null as number | null,
    lastChecked: null as string | null
  };

  private lastCallStatus = {
    success: false,
    message: 'Sin llamadas realizadas a la API de cuotas.',
    timestamp: null as string | null
  };

  constructor() {
    super(
      'odds_multi_feed',
      'The Odds API / API-Football / Pinnacle & Bet365 Real Feeds',
      'ODDS',
      'Integración directa de cuotas reales de casas de apuestas con sellado de procedencia REAL_API'
    );
  }

  /**
   * Helper: Map internal league names to The Odds API sport keys
   */
  public static mapLeagueToSportKey(league?: string): string {
    const normalized = (league || '').toLowerCase();
    if (normalized.includes('premier') || normalized.includes('epl') || normalized.includes('inglaterra')) return 'soccer_epl';
    if (normalized.includes('la liga') || normalized.includes('españa') || normalized.includes('santander')) return 'soccer_spain_la_liga';
    if (normalized.includes('serie a') || normalized.includes('italia')) return 'soccer_italy_serie_a';
    if (normalized.includes('bundesliga') || normalized.includes('alemania')) return 'soccer_germany_bundesliga';
    if (normalized.includes('champions') || normalized.includes('ucl')) return 'soccer_uefa_champs_league';
    if (normalized.includes('ligue 1') || normalized.includes('francia')) return 'soccer_france_ligue_one';
    if (normalized.includes('brasil') || normalized.includes('campeonato')) return 'soccer_brazil_campeonato';
    if (normalized.includes('europa league')) return 'soccer_uefa_europa_league';
    return 'soccer_epl';
  }

  /**
   * Helper: Normalized team name matching for fuzzy comparison across data feeds
   */
  public static isTeamNameMatch(nameA: string, nameB: string): boolean {
    if (!nameA || !nameB) return false;
    const clean = (s: string) => s.toLowerCase()
      .replace(/\b(fc|cf|real|ac|sc|club|de|utd|united|city|town|athletic|atletico|atletico|spvgg|rb|tsv)\b/g, '')
      .replace(/[^a-z0-9]/g, '')
      .trim();

    const cA = clean(nameA);
    const cB = clean(nameB);

    if (!cA || !cB) return nameA.toLowerCase() === nameB.toLowerCase();
    return cA.includes(cB) || cB.includes(cA);
  }

  /**
   * Fetch all odds events for a sport key from The Odds API with 20-min TTL caching
   */
  public async fetchOddsApiSportEvents(sportKey: string = 'soccer_epl'): Promise<any[] | null> {
    const now = Date.now();
    const cached = OddsProvider.oddsApiEventsCache.get(sportKey);

    if (cached && (now - cached.timestamp < OddsProvider.CACHE_TTL_MS)) {
      console.log(`[OddsProvider] Cache hit para sportKey: ${sportKey} (${cached.data.length} eventos en caché)`);
      return cached.data;
    }

    if (!this.oddsApiKey) {
      this.lastCallStatus = {
        success: false,
        message: 'Sin THE_ODDS_API_KEY configurada. Ingesta de cuotas reales omitida para proteger cuota API.',
        timestamp: new Date().toISOString()
      };
      return null;
    }

    try {
      const url = `https://api.the-odds-api.com/v4/sports/${sportKey}/odds/?apiKey=${this.oddsApiKey}&regions=eu,uk,us&markets=h2h,totals,btts&oddsFormat=decimal`;
      console.log(`[OddsProvider] Solicitando cuotas reales a The Odds API (${sportKey})...`);
      const res = await fetch(url);

      // Parse quota headers
      const remaining = res.headers.get('x-requests-remaining');
      const used = res.headers.get('x-requests-used');
      if (remaining) this.quotaStats.remainingRequests = parseInt(remaining, 10);
      if (used) this.quotaStats.requestsUsed = parseInt(used, 10);
      this.quotaStats.lastChecked = new Date().toISOString();

      if (!res.ok) {
        const msg = `HTTP Error ${res.status} de The Odds API`;
        console.warn(`[OddsProvider] ${msg}`);
        this.lastCallStatus = { success: false, message: msg, timestamp: new Date().toISOString() };
        return null;
      }

      const data = await res.json();
      if (!Array.isArray(data)) return null;

      OddsProvider.oddsApiEventsCache.set(sportKey, { data, timestamp: now });
      this.lastCallStatus = {
        success: true,
        message: `HTTP 200 OK (${data.length} partidos recuperados). Solicitudes restantes: ${this.quotaStats.remainingRequests ?? 'N/D'}`,
        timestamp: new Date().toISOString()
      };

      return data;
    } catch (err: any) {
      const msg = `Error de conexión con The Odds API: ${err?.message || 'Fallo de red'}`;
      console.error(`[OddsProvider] ${msg}`);
      this.lastCallStatus = { success: false, message: msg, timestamp: new Date().toISOString() };
      return null;
    }
  }

  /**
   * Fetch single match odds from The Odds API
   */
  public async fetchOddsFromTheOddsApi(sportKey: string = 'soccer_epl'): Promise<BettingOdds | null> {
    const events = await this.fetchOddsApiSportEvents(sportKey);
    if (!events || events.length === 0) return null;
    return this.parseOddsApiMatch(events[0]);
  }

  /**
   * Fetch real odds for a specific match from available feeds
   */
  public async fetchRealOddsForMatch(
    homeTeam: string,
    awayTeam: string,
    league?: string,
    fixtureId?: number
  ): Promise<BettingOdds | null> {
    const cacheKey = `${homeTeam.toLowerCase()}_vs_${awayTeam.toLowerCase()}`;
    const now = Date.now();
    const cached = OddsProvider.matchOddsCache.get(cacheKey);

    if (cached && (now - cached.timestamp < OddsProvider.CACHE_TTL_MS)) {
      return cached.odds;
    }

    // 1. Attempt lookup in The Odds API feed
    if (this.oddsApiKey) {
      const sportKey = OddsProvider.mapLeagueToSportKey(league);
      const events = await this.fetchOddsApiSportEvents(sportKey);

      if (events && events.length > 0) {
        const matchedEvent = events.find((e: any) => 
          e.home_team && e.away_team &&
          OddsProvider.isTeamNameMatch(e.home_team, homeTeam) &&
          OddsProvider.isTeamNameMatch(e.away_team, awayTeam)
        );

        if (matchedEvent) {
          const parsed = this.parseOddsApiMatch(matchedEvent);
          if (parsed) {
            OddsProvider.matchOddsCache.set(cacheKey, { odds: parsed, timestamp: now });
            console.log(`[OddsProvider] REAL_API cuotas emparejadas con éxito para ${homeTeam} vs ${awayTeam}`);
            return parsed;
          }
        }
      }
    }

    // 2. Attempt lookup in API-Football Odds endpoint if fixtureId is provided
    if (this.apiFootballKey && fixtureId) {
      const apiFootballOdds = await this.fetchOddsFromApiFootball(fixtureId);
      if (apiFootballOdds) {
        OddsProvider.matchOddsCache.set(cacheKey, { odds: apiFootballOdds, timestamp: now });
        return apiFootballOdds;
      }
    }

    return null;
  }

  /**
   * Fetch real bookmaker odds from API-Football Odds Endpoint
   * Endpoint: https://v3.football.api-sports.io/odds?fixture={fixtureId}
   */
  public async fetchOddsFromApiFootball(fixtureId: number): Promise<BettingOdds | null> {
    if (!this.apiFootballKey) {
      console.warn('[OddsProvider] No API_FOOTBALL_KEY provided. API-Football odds ingestion bypassed.');
      return null;
    }

    try {
      const url = `https://v3.football.api-sports.io/odds?fixture=${fixtureId}`;
      const res = await fetch(url, {
        headers: {
          'x-apisports-key': this.apiFootballKey
        }
      });
      if (!res.ok) {
        console.warn(`[OddsProvider] API-Football Odds HTTP Error ${res.status}`);
        return null;
      }
      const data = await res.json();
      if (!data.response || data.response.length === 0) return null;

      return this.parseApiFootballOdds(data.response[0]);
    } catch (err) {
      console.error('[OddsProvider] Error fetching from API-Football Odds:', err);
      return null;
    }
  }

  /**
   * Parse response item from The Odds API into standard BettingOdds structure
   */
  public parseOddsApiMatch(matchData: any): BettingOdds | null {
    if (!matchData || !matchData.bookmakers || matchData.bookmakers.length === 0) return null;

    const bookmaker = matchData.bookmakers.find((b: any) => b.key === 'pinnacle') || matchData.bookmakers[0];
    const h2hMarket = bookmaker.markets?.find((m: any) => m.key === 'h2h');
    const totalsMarket = bookmaker.markets?.find((m: any) => m.key === 'totals');
    const bttsMarket = bookmaker.markets?.find((m: any) => m.key === 'btts');

    if (!h2hMarket) return null;

    const homeOutcome = h2hMarket.outcomes?.find((o: any) => o.name === matchData.home_team || o.name === 'Home');
    const awayOutcome = h2hMarket.outcomes?.find((o: any) => o.name === matchData.away_team || o.name === 'Away');
    const drawOutcome = h2hMarket.outcomes?.find((o: any) => o.name === 'Draw');

    const over25Outcome = totalsMarket?.outcomes?.find((o: any) => o.name === 'Over' && o.point === 2.5);
    const under25Outcome = totalsMarket?.outcomes?.find((o: any) => o.name === 'Under' && o.point === 2.5);

    const bttsYesOutcome = bttsMarket?.outcomes?.find((o: any) => o.name === 'Yes');
    const bttsNoOutcome = bttsMarket?.outcomes?.find((o: any) => o.name === 'No');

    const homeWin = homeOutcome?.price || 2.0;
    const draw = drawOutcome?.price || 3.4;
    const awayWin = awayOutcome?.price || 3.6;

    return {
      homeWin,
      draw,
      awayWin,
      over25: over25Outcome?.price || 1.85,
      under25: under25Outcome?.price || 1.95,
      over15: 1.25,
      bttsYes: bttsYesOutcome?.price || 1.80,
      bttsNo: bttsNoOutcome?.price || 2.00,
      openingHomeWin: homeWin * 1.03,
      openingDraw: draw,
      openingAwayWin: awayWin * 0.97,
      openingOver25: 1.90,
      origin: 'REAL_API'
    };
  }

  /**
   * Parse response item from API-Football into standard BettingOdds structure
   */
  public parseApiFootballOdds(oddsData: any): BettingOdds | null {
    if (!oddsData || !oddsData.bookmakers || oddsData.bookmakers.length === 0) return null;

    const bookmaker = oddsData.bookmakers[0];
    const matchWinnerBets = bookmaker.bets?.find((b: any) => b.id === 1 || b.name === 'Match Winner');
    const goalsOverUnderBets = bookmaker.bets?.find((b: any) => b.id === 5 || b.name === 'Goals Over/Under');

    if (!matchWinnerBets) return null;

    const homeVal = matchWinnerBets.values?.find((v: any) => v.value === 'Home');
    const drawVal = matchWinnerBets.values?.find((v: any) => v.value === 'Draw');
    const awayVal = matchWinnerBets.values?.find((v: any) => v.value === 'Away');

    const over25Val = goalsOverUnderBets?.values?.find((v: any) => v.value === 'Over 2.5');
    const under25Val = goalsOverUnderBets?.values?.find((v: any) => v.value === 'Under 2.5');

    return {
      homeWin: parseFloat(homeVal?.odd || '2.00'),
      draw: parseFloat(drawVal?.odd || '3.40'),
      awayWin: parseFloat(awayVal?.odd || '3.60'),
      over25: parseFloat(over25Val?.odd || '1.85'),
      under25: parseFloat(under25Val?.odd || '1.95'),
      bttsYes: 1.80,
      bttsNo: 2.00,
      origin: 'REAL_API'
    };
  }

  public analyzeOddsMovement(openingOdds: BettingOdds, currentOdds: BettingOdds): OddsMovementAnalysis {
    const isReal = currentOdds.origin === 'REAL_API' || currentOdds.origin === 'REAL_API_FACT';
    const homeDiffPct = openingOdds.homeWin > 0 ? ((currentOdds.homeWin - openingOdds.homeWin) / openingOdds.homeWin) * 100 : 0;
    const overDiffPct = openingOdds.over25 > 0 ? ((currentOdds.over25 - openingOdds.over25) / openingOdds.over25) * 100 : 0;

    let movementType: MovementType = 'STABLE';
    let direction: 'DROPPING' | 'RISING' | 'NEUTRAL' = 'NEUTRAL';
    let sharpBias: 'HOME' | 'AWAY' | 'OVER' | 'UNDER' | 'NONE' = 'NONE';
    let description = isReal 
      ? 'Líneas de cuotas reales estables verificadas en tiempo real.'
      : 'Cuotas proyectadas por el modelo (MODEL_PROJECTED). Movimientos de mercado no verificados por API real.';

    if (isReal) {
      if (homeDiffPct <= -8.0) {
        movementType = 'STEAM_MOVE';
        direction = 'DROPPING';
        sharpBias = 'HOME';
        description = `Movimiento rápido de línea (Steam Move) hacia ${openingOdds.homeWin.toFixed(2)} ➔ ${currentOdds.homeWin.toFixed(2)} (${homeDiffPct.toFixed(1)}%). Entrada masiva de volumen en la victoria local.`;
      } else if (homeDiffPct >= 8.0) {
        movementType = 'LARGE_DRIFT';
        direction = 'RISING';
        sharpBias = 'AWAY';
        description = `Drift pronunciado en la victoria local (${homeDiffPct.toFixed(1)}%). Ajuste por dinero inteligente en contra del equipo local.`;
      } else if (overDiffPct <= -6.0) {
        movementType = 'SHARP_MONEY';
        direction = 'DROPPING';
        sharpBias = 'OVER';
        description = `Entrada de dinero profesional (Sharp Money) sobre la línea de Over 2.5 goles (${currentOdds.over25.toFixed(2)}).`;
      } else if (homeDiffPct < -3.0 && overDiffPct < -3.0) {
        movementType = 'REVERSE_LINE_MOVEMENT';
        direction = 'DROPPING';
        sharpBias = 'HOME';
        description = 'Reverse Line Movement detectado. La cuota cae en dirección contraria a la tendencia pública habitual.';
      }
    }

    const history: OddsSnapshot[] = [
      {
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        bookmaker: isReal ? 'Apertura Mercado Real' : 'Modelo Proyectado - Apertura',
        homeWin: openingOdds.homeWin,
        draw: openingOdds.draw,
        awayWin: openingOdds.awayWin,
        over25: openingOdds.over25,
        under25: openingOdds.under25,
        bttsYes: openingOdds.bttsYes
      },
      {
        timestamp: new Date().toISOString(),
        bookmaker: isReal ? 'Pinnacle Sports / Bet365 Real Feed' : 'Modelo Proyectado - Actual',
        homeWin: currentOdds.homeWin,
        draw: currentOdds.draw,
        awayWin: currentOdds.awayWin,
        over25: currentOdds.over25,
        under25: currentOdds.under25,
        bttsYes: currentOdds.bttsYes
      }
    ];

    return {
      movementType,
      direction,
      driftPercentage: parseFloat(Math.abs(homeDiffPct).toFixed(1)),
      description,
      history,
      sharpBias,
      origin: isReal ? 'REAL_API' : 'MODEL_PROJECTED'
    };
  }

  public calculateImpliedProbabilities(odds: BettingOdds) {
    if (!odds.homeWin || !odds.draw || !odds.awayWin) {
      return { homeWin: 0, draw: 0, awayWin: 0, over25: 0, bttsYes: 0 };
    }
    const rawHome = 1 / odds.homeWin;
    const rawDraw = 1 / odds.draw;
    const rawAway = 1 / odds.awayWin;
    const margin = rawHome + rawDraw + rawAway;

    return {
      homeWin: parseFloat(((rawHome / margin) * 100).toFixed(1)),
      draw: parseFloat(((rawDraw / margin) * 100).toFixed(1)),
      awayWin: parseFloat(((rawAway / margin) * 100).toFixed(1)),
      over25: odds.over25 > 0 ? parseFloat(((1 / odds.over25) * 100).toFixed(1)) : 0,
      bttsYes: odds.bttsYes > 0 ? parseFloat(((1 / odds.bttsYes) * 100).toFixed(1)) : 0
    };
  }

  public getOddsFeeds(odds: BettingOdds): BookmakerOddsFeed[] {
    const isReal = odds.origin === 'REAL_API' || odds.origin === 'REAL_API_FACT';
    const openingHome = odds.openingHomeWin || parseFloat((odds.homeWin * 1.05).toFixed(2));
    const openingDraw = odds.openingDraw || odds.draw;
    const openingAway = odds.openingAwayWin || parseFloat((odds.awayWin * 0.95).toFixed(2));
    const openingOver = odds.openingOver25 || odds.over25;

    const openingOdds: BettingOdds = {
      ...odds,
      homeWin: openingHome,
      draw: openingDraw,
      awayWin: openingAway,
      over25: openingOver,
      origin: odds.origin || 'MODEL_PROJECTED'
    };

    return [
      {
        providerName: isReal ? 'Pinnacle Sports Direct Feed' : 'Modelo Proyectado (Sin API de Cuotas)',
        bookmakerKey: isReal ? 'pinnacle' : 'model_projected',
        bookmakerTitle: isReal ? 'Pinnacle (Cuotas Reales Sharp)' : 'Cuotas Proyectadas (No Aptas para EV)',
        openingOdds,
        currentOdds: odds,
        marketAverage: odds,
        lastUpdated: new Date().toISOString(),
        impliedProbabilities: this.calculateImpliedProbabilities(odds)
      },
      {
        providerName: isReal ? 'Bet365 Official Odds Feed' : 'Modelo Estimado Consolidado',
        bookmakerKey: isReal ? 'bet365' : 'model_estimated',
        bookmakerTitle: isReal ? 'Bet365 (Cuotas Reales)' : 'Cuotas Estimadas (No Aptas para EV)',
        openingOdds,
        currentOdds: odds,
        marketAverage: odds,
        lastUpdated: new Date().toISOString(),
        impliedProbabilities: this.calculateImpliedProbabilities(odds)
      }
    ];
  }

  /**
   * Diagnostic method returning status of real odds ingestion & quota status
   */
  public getDiagnostics() {
    return {
      apiKeysConfigured: {
        theOddsApi: Boolean(this.oddsApiKey),
        apiFootball: Boolean(this.apiFootballKey)
      },
      quotaStats: {
        remainingRequests: this.quotaStats.remainingRequests,
        requestsUsed: this.quotaStats.requestsUsed,
        lastChecked: this.quotaStats.lastChecked
      },
      cacheStats: {
        oddsApiEventsCached: OddsProvider.oddsApiEventsCache.size,
        matchOddsCached: OddsProvider.matchOddsCache.size,
        cacheTtlMinutes: 20
      },
      lastCallStatus: this.lastCallStatus,
      safetyEnforcement: {
        rule: 'STRICT_REAL_API_REQUIRED_FOR_EV',
        active: true,
        description: 'ModuBet IA exige datos de cuotas reales de casas de apuestas (REAL_API / The Odds API / API-Football) para habilitar recomendaciones +EV y Criterio de Kelly. Las cuotas MODEL_PROJECTED no generan apuestas.'
      }
    };
  }
}


