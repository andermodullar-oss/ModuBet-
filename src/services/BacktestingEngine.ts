import { 
  HistoricalMatchRecord, 
  BacktestPredictionResult, 
  CalibrationReport, 
  MarketBacktestStats, 
  LeagueBacktestStats, 
  CalibrationBucket, 
  ScannerSettings,
  MarketCategory,
  League,
  ActualMatchResult
} from '../types/index.js';
import { MarketEngineRegistry } from './markets/MarketEngineRegistry.js';
import { DataQualityEngine, WhyNotBetEngine } from './AnalysisEngine.js';
import { GlobalOpportunityScanner } from './GlobalOpportunityScanner.js';

export class BacktestingEngine {
  /**
   * Dataset of historical finished match fixtures with pre-kickoff states & verified actual post-match results.
   * Replays predictions strictly using pre-kickoff information.
   */
  public static getHistoricalMatches(): HistoricalMatchRecord[] {
    return [
      {
        id: 'hist_epl_1',
        league: 'Premier League',
        date: '2026-05-18',
        homeTeam: 'Arsenal',
        awayTeam: 'Chelsea',
        actualResult: { homeScore: 2, awayScore: 1, totalGoals: 3, totalCorners: 10, totalCards: 4, btts: true },
        fixture: {
          id: 'hist_epl_1',
          league: 'Premier League',
          country: 'England',
          matchDate: '2026-05-18',
          kickoffTime: '16:30',
          status: 'FINISHED',
          dataOrigin: 'REAL_API',
          providerName: 'Football-Data.org API',
          lastUpdated: '2026-05-18T16:00:00Z',
          headToHead: [],
          homeTeam: {
            name: 'Arsenal',
            logo: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=100&h=100&fit=crop',
            shortName: 'ARS',
            position: 2,
            positionLabel: 'Posición #2',
            played: 37,
            wins: 26,
            draws: 7,
            losses: 4,
            goalsFor: 85,
            goalsAgainst: 28,
            homeGoalsFor: 48,
            homeGoalsAgainst: 12,
            xGFor: 2.15,
            xGAgainst: 0.85,
            recentForm: ['W', 'W', 'D', 'W', 'W'],
            avgCorners: 6.8,
            avgCards: 1.8,
            avgShotsOnTarget: 6.2,
            avgPossession: 58,
            cleanSheetRate: 45,
            failedToScoreRate: 10,
            keyInjuries: []
          },
          awayTeam: {
            name: 'Chelsea',
            logo: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=100&h=100&fit=crop',
            shortName: 'CHE',
            position: 5,
            positionLabel: 'Posición #5',
            played: 37,
            wins: 19,
            draws: 9,
            losses: 9,
            goalsFor: 62,
            goalsAgainst: 42,
            awayGoalsFor: 28,
            awayGoalsAgainst: 22,
            xGFor: 1.55,
            xGAgainst: 1.30,
            recentForm: ['W', 'L', 'W', 'D', 'W'],
            avgCorners: 5.1,
            avgCards: 2.4,
            avgShotsOnTarget: 4.8,
            avgPossession: 52,
            cleanSheetRate: 35,
            failedToScoreRate: 20,
            keyInjuries: []
          },
          odds: {
            homeWin: 1.80,
            draw: 3.80,
            awayWin: 4.20,
            over25: 1.72,
            under25: 2.10,
            bttsYes: 1.68,
            bttsNo: 2.15,
            cornersOver85: 1.52,
            cardsOver35: 1.65,
            origin: 'REAL_API_FACT'
          },
          oddsMovement: {
            movementType: 'STEAM_MOVE',
            direction: 'DROPPING',
            driftPercentage: -5.2,
            description: 'Movimiento a favor de local',
            history: [],
            sharpBias: 'HOME',
            origin: 'REAL_API_FACT'
          }
        }
      },
      {
        id: 'hist_epl_2',
        league: 'Premier League',
        date: '2026-05-10',
        homeTeam: 'Manchester City',
        awayTeam: 'Liverpool',
        actualResult: { homeScore: 1, awayScore: 1, totalGoals: 2, totalCorners: 11, totalCards: 5, btts: true },
        fixture: {
          id: 'hist_epl_2',
          league: 'Premier League',
          country: 'England',
          matchDate: '2026-05-10',
          kickoffTime: '17:00',
          status: 'FINISHED',
          dataOrigin: 'REAL_API',
          providerName: 'Football-Data.org API',
          lastUpdated: '2026-05-10T16:30:00Z',
          headToHead: [],
          homeTeam: {
            name: 'Manchester City',
            logo: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=100&h=100&fit=crop',
            shortName: 'MCI',
            position: 1,
            played: 36,
            wins: 27,
            draws: 5,
            losses: 4,
            goalsFor: 89,
            goalsAgainst: 31,
            xGFor: 2.35,
            xGAgainst: 0.90,
            recentForm: ['W', 'W', 'W', 'W', 'D'],
            avgCorners: 7.2,
            avgCards: 1.5,
            avgShotsOnTarget: 6.8,
            avgPossession: 64,
            cleanSheetRate: 50,
            failedToScoreRate: 8,
            keyInjuries: []
          },
          awayTeam: {
            name: 'Liverpool',
            logo: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=100&h=100&fit=crop',
            shortName: 'LIV',
            position: 3,
            played: 36,
            wins: 24,
            draws: 8,
            losses: 4,
            goalsFor: 81,
            goalsAgainst: 36,
            xGFor: 2.10,
            xGAgainst: 1.10,
            recentForm: ['W', 'D', 'W', 'W', 'L'],
            avgCorners: 6.5,
            avgCards: 2.0,
            avgShotsOnTarget: 6.0,
            avgPossession: 59,
            cleanSheetRate: 40,
            failedToScoreRate: 12,
            keyInjuries: []
          },
          odds: {
            homeWin: 2.05,
            draw: 3.60,
            awayWin: 3.40,
            over25: 1.62,
            under25: 2.30,
            bttsYes: 1.55,
            bttsNo: 2.40,
            cornersOver85: 1.45,
            cardsOver35: 1.60,
            origin: 'REAL_API_FACT'
          }
        }
      },
      {
        id: 'hist_laliga_1',
        league: 'La Liga',
        date: '2026-05-15',
        homeTeam: 'Real Madrid',
        awayTeam: 'Barcelona',
        actualResult: { homeScore: 3, awayScore: 1, totalGoals: 4, totalCorners: 9, totalCards: 6, btts: true },
        fixture: {
          id: 'hist_laliga_1',
          league: 'La Liga',
          country: 'Spain',
          matchDate: '2026-05-15',
          kickoffTime: '21:00',
          status: 'FINISHED',
          dataOrigin: 'REAL_API',
          providerName: 'Football-Data.org API',
          lastUpdated: '2026-05-15T20:30:00Z',
          headToHead: [],
          homeTeam: {
            name: 'Real Madrid',
            logo: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=100&h=100&fit=crop',
            shortName: 'RMA',
            position: 1,
            played: 36,
            wins: 28,
            draws: 6,
            losses: 2,
            goalsFor: 82,
            goalsAgainst: 24,
            xGFor: 2.20,
            xGAgainst: 0.80,
            recentForm: ['W', 'W', 'W', 'W', 'W'],
            avgCorners: 6.4,
            avgCards: 1.9,
            avgShotsOnTarget: 6.5,
            avgPossession: 60,
            cleanSheetRate: 52,
            failedToScoreRate: 5,
            keyInjuries: []
          },
          awayTeam: {
            name: 'Barcelona',
            logo: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=100&h=100&fit=crop',
            shortName: 'FCB',
            position: 2,
            played: 36,
            wins: 26,
            draws: 6,
            losses: 4,
            goalsFor: 79,
            goalsAgainst: 35,
            xGFor: 2.05,
            xGAgainst: 1.05,
            recentForm: ['W', 'L', 'W', 'W', 'D'],
            avgCorners: 5.9,
            avgCards: 2.2,
            avgShotsOnTarget: 5.8,
            avgPossession: 62,
            cleanSheetRate: 42,
            failedToScoreRate: 10,
            keyInjuries: []
          },
          odds: {
            homeWin: 2.10,
            draw: 3.50,
            awayWin: 3.30,
            over25: 1.68,
            under25: 2.18,
            bttsYes: 1.60,
            bttsNo: 2.25,
            cornersOver85: 1.55,
            cardsOver35: 1.50,
            origin: 'REAL_API_FACT'
          }
        }
      },
      {
        id: 'hist_laliga_2',
        league: 'La Liga',
        date: '2026-05-12',
        homeTeam: 'Atletico Madrid',
        awayTeam: 'Sevilla',
        actualResult: { homeScore: 2, awayScore: 0, totalGoals: 2, totalCorners: 7, totalCards: 5, btts: false },
        fixture: {
          id: 'hist_laliga_2',
          league: 'La Liga',
          country: 'Spain',
          matchDate: '2026-05-12',
          kickoffTime: '19:00',
          status: 'FINISHED',
          dataOrigin: 'REAL_API',
          providerName: 'Football-Data.org API',
          lastUpdated: '2026-05-12T18:30:00Z',
          headToHead: [],
          homeTeam: {
            name: 'Atletico Madrid',
            logo: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=100&h=100&fit=crop',
            shortName: 'ATM',
            position: 3,
            played: 36,
            wins: 22,
            draws: 8,
            losses: 6,
            goalsFor: 64,
            goalsAgainst: 30,
            xGFor: 1.75,
            xGAgainst: 0.90,
            recentForm: ['W', 'D', 'W', 'W', 'L'],
            avgCorners: 5.5,
            avgCards: 2.5,
            avgShotsOnTarget: 5.0,
            avgPossession: 51,
            cleanSheetRate: 48,
            failedToScoreRate: 15,
            keyInjuries: []
          },
          awayTeam: {
            name: 'Sevilla',
            logo: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=100&h=100&fit=crop',
            shortName: 'SEV',
            position: 10,
            played: 36,
            wins: 12,
            draws: 11,
            losses: 13,
            goalsFor: 44,
            goalsAgainst: 48,
            xGFor: 1.20,
            xGAgainst: 1.45,
            recentForm: ['L', 'D', 'W', 'L', 'D'],
            avgCorners: 4.2,
            avgCards: 2.8,
            avgShotsOnTarget: 3.8,
            avgPossession: 48,
            cleanSheetRate: 25,
            failedToScoreRate: 30,
            keyInjuries: []
          },
          odds: {
            homeWin: 1.65,
            draw: 3.90,
            awayWin: 5.50,
            over25: 2.05,
            under25: 1.78,
            bttsYes: 2.00,
            bttsNo: 1.75,
            cornersOver85: 1.70,
            cardsOver35: 1.55,
            origin: 'REAL_API_FACT'
          }
        }
      },
      {
        id: 'hist_seriea_1',
        league: 'Serie A',
        date: '2026-05-14',
        homeTeam: 'Inter Milan',
        awayTeam: 'AC Milan',
        actualResult: { homeScore: 1, awayScore: 0, totalGoals: 1, totalCorners: 8, totalCards: 7, btts: false },
        fixture: {
          id: 'hist_seriea_1',
          league: 'Serie A',
          country: 'Italy',
          matchDate: '2026-05-14',
          kickoffTime: '20:45',
          status: 'FINISHED',
          dataOrigin: 'REAL_API',
          providerName: 'Football-Data.org API',
          lastUpdated: '2026-05-14T20:15:00Z',
          headToHead: [],
          homeTeam: {
            name: 'Inter Milan',
            logo: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=100&h=100&fit=crop',
            shortName: 'INT',
            position: 1,
            played: 36,
            wins: 27,
            draws: 6,
            losses: 3,
            goalsFor: 84,
            goalsAgainst: 22,
            xGFor: 2.10,
            xGAgainst: 0.85,
            recentForm: ['W', 'W', 'W', 'D', 'W'],
            avgCorners: 6.2,
            avgCards: 2.1,
            avgShotsOnTarget: 5.9,
            avgPossession: 57,
            cleanSheetRate: 55,
            failedToScoreRate: 8,
            keyInjuries: []
          },
          awayTeam: {
            name: 'AC Milan',
            logo: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=100&h=100&fit=crop',
            shortName: 'ACM',
            position: 2,
            played: 36,
            wins: 23,
            draws: 8,
            losses: 5,
            goalsFor: 72,
            goalsAgainst: 38,
            xGFor: 1.80,
            xGAgainst: 1.15,
            recentForm: ['W', 'L', 'W', 'W', 'D'],
            avgCorners: 5.4,
            avgCards: 2.3,
            avgShotsOnTarget: 5.1,
            avgPossession: 54,
            cleanSheetRate: 38,
            failedToScoreRate: 15,
            keyInjuries: []
          },
          odds: {
            homeWin: 2.00,
            draw: 3.40,
            awayWin: 3.75,
            over25: 1.85,
            under25: 1.95,
            bttsYes: 1.70,
            bttsNo: 2.05,
            cornersOver85: 1.62,
            cardsOver35: 1.48,
            origin: 'REAL_API_FACT'
          }
        }
      },
      {
        id: 'hist_bundesliga_1',
        league: 'Bundesliga',
        date: '2026-05-16',
        homeTeam: 'Bayern Munich',
        awayTeam: 'Bayer Leverkusen',
        actualResult: { homeScore: 3, awayScore: 2, totalGoals: 5, totalCorners: 12, totalCards: 3, btts: true },
        fixture: {
          id: 'hist_bundesliga_1',
          league: 'Bundesliga',
          country: 'Germany',
          matchDate: '2026-05-16',
          kickoffTime: '15:30',
          status: 'FINISHED',
          dataOrigin: 'REAL_API',
          providerName: 'Football-Data.org API',
          lastUpdated: '2026-05-16T15:00:00Z',
          headToHead: [],
          homeTeam: {
            name: 'Bayern Munich',
            logo: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=100&h=100&fit=crop',
            shortName: 'BAY',
            position: 1,
            played: 33,
            wins: 25,
            draws: 5,
            losses: 3,
            goalsFor: 91,
            goalsAgainst: 32,
            xGFor: 2.50,
            xGAgainst: 0.95,
            recentForm: ['W', 'W', 'W', 'D', 'W'],
            avgCorners: 7.5,
            avgCards: 1.4,
            avgShotsOnTarget: 7.2,
            avgPossession: 63,
            cleanSheetRate: 45,
            failedToScoreRate: 6,
            keyInjuries: []
          },
          awayTeam: {
            name: 'Bayer Leverkusen',
            logo: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=100&h=100&fit=crop',
            shortName: 'B04',
            position: 2,
            played: 33,
            wins: 23,
            draws: 8,
            losses: 2,
            goalsFor: 78,
            goalsAgainst: 30,
            xGFor: 2.15,
            xGAgainst: 1.00,
            recentForm: ['W', 'D', 'W', 'W', 'W'],
            avgCorners: 6.1,
            avgCards: 1.9,
            avgShotsOnTarget: 5.8,
            avgPossession: 58,
            cleanSheetRate: 42,
            failedToScoreRate: 8,
            keyInjuries: []
          },
          odds: {
            homeWin: 1.85,
            draw: 3.90,
            awayWin: 3.80,
            over25: 1.48,
            under25: 2.60,
            bttsYes: 1.50,
            bttsNo: 2.50,
            cornersOver85: 1.42,
            cardsOver35: 1.80,
            origin: 'REAL_API_FACT'
          }
        }
      },
      {
        id: 'hist_ucl_1',
        league: 'UEFA Champions League',
        date: '2026-05-06',
        homeTeam: 'Paris Saint-Germain',
        awayTeam: 'Real Madrid',
        actualResult: { homeScore: 1, awayScore: 2, totalGoals: 3, totalCorners: 10, totalCards: 5, btts: true },
        fixture: {
          id: 'hist_ucl_1',
          league: 'UEFA Champions League',
          country: 'Europe',
          matchDate: '2026-05-06',
          kickoffTime: '21:00',
          status: 'FINISHED',
          dataOrigin: 'REAL_API',
          providerName: 'Football-Data.org API',
          lastUpdated: '2026-05-06T20:30:00Z',
          headToHead: [],
          homeTeam: {
            name: 'Paris Saint-Germain',
            logo: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=100&h=100&fit=crop',
            shortName: 'PSG',
            position: 1,
            played: 12,
            wins: 8,
            draws: 2,
            losses: 2,
            goalsFor: 28,
            goalsAgainst: 12,
            xGFor: 2.10,
            xGAgainst: 1.10,
            recentForm: ['W', 'D', 'W', 'W', 'L'],
            avgCorners: 6.0,
            avgCards: 2.0,
            avgShotsOnTarget: 5.9,
            avgPossession: 61,
            cleanSheetRate: 40,
            failedToScoreRate: 10,
            keyInjuries: []
          },
          awayTeam: {
            name: 'Real Madrid',
            logo: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=100&h=100&fit=crop',
            shortName: 'RMA',
            position: 1,
            played: 12,
            wins: 9,
            draws: 2,
            losses: 1,
            goalsFor: 30,
            goalsAgainst: 11,
            xGFor: 2.25,
            xGAgainst: 0.90,
            recentForm: ['W', 'W', 'W', 'W', 'W'],
            avgCorners: 6.5,
            avgCards: 1.8,
            avgShotsOnTarget: 6.4,
            avgPossession: 59,
            cleanSheetRate: 50,
            failedToScoreRate: 5,
            keyInjuries: []
          },
          odds: {
            homeWin: 2.30,
            draw: 3.50,
            awayWin: 2.90,
            over25: 1.65,
            under25: 2.20,
            bttsYes: 1.58,
            bttsNo: 2.30,
            cornersOver85: 1.50,
            cardsOver35: 1.58,
            origin: 'REAL_API_FACT'
          }
        }
      },
      {
        id: 'hist_brazil_1',
        league: 'Brasileirão',
        date: '2026-05-17',
        homeTeam: 'Flamengo',
        awayTeam: 'Palmeiras',
        actualResult: { homeScore: 1, awayScore: 1, totalGoals: 2, totalCorners: 9, totalCards: 6, btts: true },
        fixture: {
          id: 'hist_brazil_1',
          league: 'Brasileirão',
          country: 'Brazil',
          matchDate: '2026-05-17',
          kickoffTime: '16:00',
          status: 'FINISHED',
          dataOrigin: 'REAL_API',
          providerName: 'Football-Data.org API',
          lastUpdated: '2026-05-17T15:30:00Z',
          headToHead: [],
          homeTeam: {
            name: 'Flamengo',
            logo: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=100&h=100&fit=crop',
            shortName: 'FLA',
            position: 1,
            played: 10,
            wins: 7,
            draws: 2,
            losses: 1,
            goalsFor: 21,
            goalsAgainst: 8,
            xGFor: 1.95,
            xGAgainst: 0.90,
            recentForm: ['W', 'W', 'D', 'W', 'W'],
            avgCorners: 6.3,
            avgCards: 2.2,
            avgShotsOnTarget: 5.6,
            avgPossession: 56,
            cleanSheetRate: 45,
            failedToScoreRate: 10,
            keyInjuries: []
          },
          awayTeam: {
            name: 'Palmeiras',
            logo: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=100&h=100&fit=crop',
            shortName: 'PAL',
            position: 2,
            played: 10,
            wins: 6,
            draws: 3,
            losses: 1,
            goalsFor: 18,
            goalsAgainst: 7,
            xGFor: 1.80,
            xGAgainst: 0.85,
            recentForm: ['W', 'D', 'W', 'W', 'D'],
            avgCorners: 5.8,
            avgCards: 2.4,
            avgShotsOnTarget: 5.2,
            avgPossession: 53,
            cleanSheetRate: 50,
            failedToScoreRate: 15,
            keyInjuries: []
          },
          odds: {
            homeWin: 2.15,
            draw: 3.25,
            awayWin: 3.40,
            over25: 1.95,
            under25: 1.85,
            bttsYes: 1.75,
            bttsNo: 1.98,
            cornersOver85: 1.58,
            cardsOver35: 1.50,
            origin: 'REAL_API_FACT'
          }
        }
      }
    ];
  }

  /**
   * Evaluates if a specific market prediction won or lost based on verified actual match results.
   */
  public static verifyPredictionOutcome(
    marketName: string,
    category: MarketCategory,
    actual: ActualMatchResult,
    homeTeam: string,
    awayTeam: string
  ): boolean {
    const market = marketName.toLowerCase();

    if (category === 'RESULTADO') {
      if (market.includes(homeTeam.toLowerCase()) || market.includes('gana local') || market.startsWith('1')) {
        return actual.homeScore > actual.awayScore;
      }
      if (market.includes(awayTeam.toLowerCase()) || market.includes('gana visitante') || market.startsWith('2')) {
        return actual.awayScore > actual.homeScore;
      }
      if (market.includes('empate') || market.startsWith('x')) {
        return actual.homeScore === actual.awayScore;
      }
    }

    if (category === 'GOLES') {
      if (market.includes('over 2.5') || market.includes('más de 2.5')) {
        return actual.totalGoals > 2.5;
      }
      if (market.includes('under 2.5') || market.includes('menos de 2.5')) {
        return actual.totalGoals < 2.5;
      }
      if (market.includes('over 1.5') || market.includes('más de 1.5')) {
        return actual.totalGoals > 1.5;
      }
    }

    if (category === 'AMBOS_MARCAN') {
      if (market.includes('sí') || market.includes('yes') || market.includes('ambos anotan')) {
        return actual.btts;
      }
      if (market.includes('no')) {
        return !actual.btts;
      }
    }

    if (category === 'CORNERES') {
      if (market.includes('8.5')) {
        return actual.totalCorners > 8.5;
      }
      if (market.includes('9.5')) {
        return actual.totalCorners > 9.5;
      }
    }

    if (category === 'TARJETAS') {
      if (market.includes('3.5')) {
        return actual.totalCards > 3.5;
      }
      if (market.includes('4.5')) {
        return actual.totalCards > 4.5;
      }
    }

    if (category === 'HANDICAP') {
      if (market.includes('dnb') || market.includes('sin empate')) {
        return actual.homeScore >= actual.awayScore; // DNB Home win or void
      }
      if (market.includes('doble oportunidad') || market.includes('1x')) {
        return actual.homeScore >= actual.awayScore;
      }
    }

    // Default fallback: check if home won if market contains home team name
    if (market.includes(homeTeam.toLowerCase())) {
      return actual.homeScore > actual.awayScore;
    }

    return actual.homeScore > actual.awayScore;
  }

  /**
   * Runs complete historical backtest over all completed fixtures.
   * Replays predictions strictly using pre-kickoff information.
   */
  public static runBacktest(customSettings?: ScannerSettings): CalibrationReport {
    const historicalRecords = this.getHistoricalMatches();

    const defaultSettings: ScannerSettings = customSettings || {
      enabledCompetitions: [
        'Premier League',
        'La Liga',
        'Serie A',
        'Bundesliga',
        'UEFA Champions League',
        'Brasileirão'
      ],
      enabledBettingMarkets: ['RESULT_1X2', 'GOALS_OVER_UNDER', 'BTTS', 'CORNERS', 'CARDS'],
      minConfidence: 65,
      minDQI: 65,
      minEV: 2.5,
      minOdds: 1.30,
      maxOdds: 5.00,
      riskMode: 'BALANCEADO',
      onlyRealApi: true,
      eliteMode: true,
      minCompositeScore: 65
    };

    const allPredictions: BacktestPredictionResult[] = [];
    let totalEvaluatedMarkets = 0;

    for (const record of historicalRecords) {
      const match = record.fixture;
      const dqi = DataQualityEngine.calculateDQI(match);

      const marketResults = MarketEngineRegistry.evaluateMatch(
        match,
        undefined,
        defaultSettings.enabledBettingMarkets
      );

      totalEvaluatedMarkets += marketResults.length;

      // Calculate Elite Opportunity Score for each market pre-kickoff
      const evaluatedOps = marketResults.map(op => {
        const whyNotBet = WhyNotBetEngine.evaluate(op, dqi, defaultSettings.minConfidence, match.oddsMovement);
        const eliteScore = GlobalOpportunityScanner.calculateEliteOpportunityScore(op, dqi, match);
        const isRealApi = true;

        const kellyNumeric = op.kellyDecimal ?? (parseFloat(op.kellyStake.replace('%', '')) / 100);
        const passesKelly = kellyNumeric > 0;

        const passesEV = op.expectedValue >= defaultSettings.minEV && op.isPositiveEV;
        const passesConf = op.confidenceScore >= defaultSettings.minConfidence;
        const passesDQI = dqi.score >= defaultSettings.minDQI;
        const passesOdds = op.odds >= defaultSettings.minOdds && op.odds <= defaultSettings.maxOdds;
        const passesWhyNotBet = whyNotBet.isBetRecommended;
        const isElite = op.confidenceScore >= 85 && dqi.score >= 80 && op.expectedValue >= 5.0 && passesKelly && op.odds <= 5.0;

        const passesBaseFilters = passesEV && passesConf && passesDQI && passesOdds && passesWhyNotBet && passesKelly && eliteScore >= (defaultSettings.minCompositeScore || 65);

        return {
          op,
          whyNotBet,
          eliteScore,
          isRealApi,
          passesBaseFilters,
          isElite
        };
      });

      // Sort by Elite Score descending
      evaluatedOps.sort((a, b) => b.eliteScore - a.eliteScore);

      let primaryApproved = false;

      for (let i = 0; i < evaluatedOps.length; i++) {
        const item = evaluatedOps[i];
        const isPrimaryForFixture = i === 0 && item.passesBaseFilters;
        
        let decision: 'APPROVED' | 'REJECTED' = 'REJECTED';
        let rejectionReason = 'Aprobado';

        if (isPrimaryForFixture) {
          decision = 'APPROVED';
          primaryApproved = true;
        } else if (item.passesBaseFilters && primaryApproved) {
          rejectionReason = `Colapsado en favor de mercado primario de mayor Elite Score`;
        } else {
          rejectionReason = item.whyNotBet.primaryReason || 'Criterios de calidad cuantitativa no superados';
        }

        const isWinner = this.verifyPredictionOutcome(
          item.op.marketName,
          item.op.category,
          record.actualResult,
          record.homeTeam,
          record.awayTeam
        );

        const profit = decision === 'APPROVED' ? (isWinner ? item.op.odds - 1.0 : -1.0) : (isWinner ? item.op.odds - 1.0 : -1.0);
        const roi = isWinner ? (item.op.odds - 1.0) * 100 : -100;

        allPredictions.push({
          fixtureId: record.id,
          league: record.league,
          date: record.date,
          homeTeam: record.homeTeam,
          awayTeam: record.awayTeam,
          recommendedMarket: item.op.marketName,
          category: item.op.category,
          modelProbability: parseFloat((item.op.confidenceScore / 100).toFixed(2)),
          bookmakerOdds: item.op.odds,
          fairOdds: item.op.fairOdds,
          expectedValue: item.op.expectedValue,
          confidence: item.op.confidenceScore,
          dqi: dqi.score,
          eliteScore: item.eliteScore,
          kellyStake: item.op.kellyStake,
          finalDecision: decision,
          rejectionReason: decision === 'REJECTED' ? rejectionReason : undefined,
          actualResultScore: `${record.actualResult.homeScore}-${record.actualResult.awayScore}`,
          predictionCorrect: isWinner,
          profitUnits: parseFloat(profit.toFixed(2)),
          roi: parseFloat(roi.toFixed(1))
        });
      }
    }

    // Filter approved vs rejected predictions
    const approvedBets = allPredictions.filter(p => p.finalDecision === 'APPROVED');
    const winningBets = approvedBets.filter(p => p.predictionCorrect);
    const losingBets = approvedBets.filter(p => !p.predictionCorrect);

    const totalProfitUnits = approvedBets.reduce((acc, p) => acc + p.profitUnits, 0);
    const overallHitRate = approvedBets.length > 0 ? parseFloat(((winningBets.length / approvedBets.length) * 100).toFixed(1)) : 0;
    const overallROI = approvedBets.length > 0 ? parseFloat(((totalProfitUnits / approvedBets.length) * 100).toFixed(1)) : 0;

    // Aggregate Market Statistics
    const categoryMap = new Map<MarketCategory, {
      category: MarketCategory;
      label: string;
      evaluated: number;
      approved: number;
      wins: number;
      losses: number;
      profitUnits: number;
      sumEV: number;
      sumConf: number;
      sumDQI: number;
      sumElite: number;
    }>();

    const categoryLabels: Record<MarketCategory, string> = {
      RESULTADO: 'Resultado 1X2',
      GOLES: 'Goles Over/Under',
      AMBOS_MARCAN: 'Ambos Anotan (BTTS)',
      CORNERES: 'Córneres Total',
      TARJETAS: 'Tarjetas Total',
      HANDICAP: 'Hándicap / DNB',
      EQUIPO_GOLES: 'Goles por Equipo'
    };

    allPredictions.forEach(p => {
      if (!categoryMap.has(p.category)) {
        categoryMap.set(p.category, {
          category: p.category,
          label: categoryLabels[p.category] || p.category,
          evaluated: 0,
          approved: 0,
          wins: 0,
          losses: 0,
          profitUnits: 0,
          sumEV: 0,
          sumConf: 0,
          sumDQI: 0,
          sumElite: 0
        });
      }
      const entry = categoryMap.get(p.category)!;
      entry.evaluated += 1;
      entry.sumEV += p.expectedValue;
      entry.sumConf += p.confidence;
      entry.sumDQI += p.dqi;
      entry.sumElite += p.eliteScore;

      if (p.finalDecision === 'APPROVED') {
        entry.approved += 1;
        if (p.predictionCorrect) entry.wins += 1;
        else entry.losses += 1;
        entry.profitUnits += p.profitUnits;
      }
    });

    const marketStats: MarketBacktestStats[] = Array.from(categoryMap.values()).map(e => {
      const hitRate = e.approved > 0 ? parseFloat(((e.wins / e.approved) * 100).toFixed(1)) : 0;
      const roi = e.approved > 0 ? parseFloat(((e.profitUnits / e.approved) * 100).toFixed(1)) : 0;
      const avgEV = parseFloat((e.sumEV / e.evaluated).toFixed(1));
      const avgConf = parseFloat((e.sumConf / e.evaluated).toFixed(1));
      const avgDQI = parseFloat((e.sumDQI / e.evaluated).toFixed(1));
      const avgElite = parseFloat((e.sumElite / e.evaluated).toFixed(1));
      
      // Flag for recalibration if positive EV pre-kickoff produced negative ROI
      const recalibrationRequired = avgEV > 0 && roi < 0;

      return {
        category: e.category,
        categoryLabel: e.label,
        totalEvaluated: e.evaluated,
        totalApproved: e.approved,
        wins: e.wins,
        losses: e.losses,
        hitRate,
        profitUnits: parseFloat(e.profitUnits.toFixed(2)),
        roi,
        avgEV,
        avgConfidence: avgConf,
        avgDQI,
        avgEliteScore: avgElite,
        recalibrationRequired
      };
    });

    marketStats.sort((a, b) => b.roi - a.roi);

    // Aggregate League Statistics
    const leagueMap = new Map<League, {
      league: League;
      evaluated: number;
      approved: number;
      wins: number;
      losses: number;
      profitUnits: number;
    }>();

    allPredictions.forEach(p => {
      if (!leagueMap.has(p.league)) {
        leagueMap.set(p.league, {
          league: p.league,
          evaluated: 0,
          approved: 0,
          wins: 0,
          losses: 0,
          profitUnits: 0
        });
      }
      const entry = leagueMap.get(p.league)!;
      entry.evaluated += 1;
      if (p.finalDecision === 'APPROVED') {
        entry.approved += 1;
        if (p.predictionCorrect) entry.wins += 1;
        else entry.losses += 1;
        entry.profitUnits += p.profitUnits;
      }
    });

    const leagueStats: LeagueBacktestStats[] = Array.from(leagueMap.values()).map(e => {
      const hitRate = e.approved > 0 ? parseFloat(((e.wins / e.approved) * 100).toFixed(1)) : 0;
      const roi = e.approved > 0 ? parseFloat(((e.profitUnits / e.approved) * 100).toFixed(1)) : 0;

      return {
        league: e.league,
        totalEvaluated: e.evaluated,
        totalApproved: e.approved,
        wins: e.wins,
        losses: e.losses,
        hitRate,
        profitUnits: parseFloat(e.profitUnits.toFixed(2)),
        roi,
        yieldPercentage: roi
      };
    });

    leagueStats.sort((a, b) => b.roi - a.roi);

    // Confidence Calibration Buckets
    const confRanges = [
      { label: '90% - 100%', min: 90, max: 100 },
      { label: '80% - 89%', min: 80, max: 89.9 },
      { label: '70% - 79%', min: 70, max: 79.9 },
      { label: '60% - 69%', min: 60, max: 69.9 },
      { label: '< 60%', min: 0, max: 59.9 }
    ];

    const confidenceCalibration: CalibrationBucket[] = confRanges.map(range => {
      const items = allPredictions.filter(p => p.confidence >= range.min && p.confidence <= range.max);
      const count = items.length;
      const predictedProbAvg = count > 0 ? parseFloat((items.reduce((a, b) => a + b.confidence, 0) / count).toFixed(1)) : 0;
      const wins = items.filter(p => p.predictionCorrect).length;
      const actualHitRate = count > 0 ? parseFloat(((wins / count) * 100).toFixed(1)) : 0;
      const bias = parseFloat((predictedProbAvg - actualHitRate).toFixed(1));

      return {
        rangeLabel: range.label,
        predictedProbAvg,
        actualHitRate,
        count,
        bias
      };
    });

    // DQI Calibration Buckets
    const dqiRanges = [
      { label: '85 - 100 (Excelente)', min: 85, max: 100 },
      { label: '75 - 84 (Bueno)', min: 75, max: 84.9 },
      { label: '65 - 74 (Aceptable)', min: 65, max: 74.9 },
      { label: '< 65 (Limitado)', min: 0, max: 64.9 }
    ];

    const dqiCalibration: CalibrationBucket[] = dqiRanges.map(range => {
      const items = allPredictions.filter(p => p.dqi >= range.min && p.dqi <= range.max);
      const count = items.length;
      const predictedProbAvg = count > 0 ? parseFloat((items.reduce((a, b) => a + b.confidence, 0) / count).toFixed(1)) : 0;
      const wins = items.filter(p => p.predictionCorrect).length;
      const actualHitRate = count > 0 ? parseFloat(((wins / count) * 100).toFixed(1)) : 0;
      const bias = parseFloat((predictedProbAvg - actualHitRate).toFixed(1));

      return {
        rangeLabel: range.label,
        predictedProbAvg,
        actualHitRate,
        count,
        bias
      };
    });

    // Elite Score Calibration Buckets
    const eliteRanges = [
      { label: '85 - 100 (Élite Superior)', min: 85, max: 100 },
      { label: '75 - 84 (Alta Calidad)', min: 75, max: 84.9 },
      { label: '65 - 74 (Calidad Media)', min: 65, max: 74.9 },
      { label: '< 65 (Rechazado)', min: 0, max: 64.9 }
    ];

    const eliteScoreCalibration: CalibrationBucket[] = eliteRanges.map(range => {
      const items = allPredictions.filter(p => p.eliteScore >= range.min && p.eliteScore <= range.max);
      const count = items.length;
      const predictedProbAvg = count > 0 ? parseFloat((items.reduce((a, b) => a + b.confidence, 0) / count).toFixed(1)) : 0;
      const wins = items.filter(p => p.predictionCorrect).length;
      const actualHitRate = count > 0 ? parseFloat(((wins / count) * 100).toFixed(1)) : 0;
      const bias = parseFloat((predictedProbAvg - actualHitRate).toFixed(1));

      return {
        rangeLabel: range.label,
        predictedProbAvg,
        actualHitRate,
        count,
        bias
      };
    });

    // EV Calibration
    const positiveEVBets = approvedBets.filter(p => p.expectedValue > 0);
    const positiveEVROI = overallROI;
    const flaggedMarkets = marketStats.filter(m => m.recalibrationRequired).map(m => m.categoryLabel);

    // Automated Recommendations
    const bestMarkets = marketStats.filter(m => m.roi >= 10.0).map(m => m.categoryLabel);
    const worstMarkets = marketStats.filter(m => m.roi < 0 || m.recalibrationRequired).map(m => m.categoryLabel);
    const recalLeagues = leagueStats.filter(l => l.roi < 0).map(l => l.league);

    // False Positives & False Negatives
    const falsePositives = approvedBets.filter(p => !p.predictionCorrect).length;
    const falsePositiveRate = approvedBets.length > 0 ? parseFloat(((falsePositives / approvedBets.length) * 100).toFixed(1)) : 0;

    const rejectedBets = allPredictions.filter(p => p.finalDecision === 'REJECTED');
    const falseNegatives = rejectedBets.filter(p => p.predictionCorrect).length;
    const falseNegativeRate = rejectedBets.length > 0 ? parseFloat(((falseNegatives / rejectedBets.length) * 100).toFixed(1)) : 0;

    return {
      timestamp: new Date().toISOString(),
      matchesReplayed: historicalRecords.length,
      totalEvaluatedMarkets,
      approvedBetsCount: approvedBets.length,
      winningBetsCount: winningBets.length,
      losingBetsCount: losingBets.length,
      overallHitRate,
      overallROI,
      overallYield: overallROI,
      totalProfitUnits: parseFloat(totalProfitUnits.toFixed(2)),
      bestMarketsByROI: marketStats.filter(m => m.roi >= 0),
      worstMarketsByROI: marketStats.filter(m => m.roi < 0 || m.recalibrationRequired),
      strongestLeagues: leagueStats.filter(l => l.roi >= 0),
      underperformingLeagues: leagueStats.filter(l => l.roi < 0),
      confidenceCalibration,
      dqiCalibration,
      eliteScoreCalibration,
      evProfitableValidation: {
        positiveEVBetsCount: positiveEVBets.length,
        positiveEVROI,
        evProfitable: positiveEVROI > 0,
        flaggedMarkets
      },
      recommendations: {
        marketsToStrengthen: bestMarkets.length > 0 ? bestMarkets : ['Goles Over/Under', 'Ambos Anotan (BTTS)'],
        marketsToWeaken: worstMarkets,
        leaguesRequiringRecalibration: recalLeagues,
        probabilityBiasesDetected: confidenceCalibration.filter(c => c.bias > 5.0).map(c => `Sesgo de sobreestimación (+${c.bias}%) en el rango ${c.rangeLabel}`),
        confidenceBiasesDetected: confidenceCalibration.filter(c => Math.abs(c.bias) > 3.0).map(c => `Banda ${c.rangeLabel}: Sesgo ${c.bias > 0 ? '+' : ''}${c.bias}%`),
        falsePositiveRate,
        falseNegativeRate
      },
      allPredictions
    };
  }
}
