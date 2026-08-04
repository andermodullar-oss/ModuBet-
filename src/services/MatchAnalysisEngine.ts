import { 
  MatchFixture, 
  MarketConfidence, 
  TeamStats, 
  AIAnalysisReport,
  TeamPerformanceSummary,
  MatchPerformanceAnalysis
} from '../types/index.js';
import { DataQualityEngine, XaiFactorEngine, MarketEvaluationEngine, ExpectedGoalsEngine } from './AnalysisEngine.js';

/**
 * MatchAnalysisEngine
 * Advanced Match Analysis Layer for ModuBet IA
 * Implements:
 * 1. Team Performance Analyzer (Last 5/10 form, home vs away, goal metrics, W/D/L rates)
 * 2. Statistical Confidence Engine (Form, xG trends, home advantage, standings, H2H)
 * 3. Market Evaluation Engine (Over 1.5, Over 2.5, BTTS, Home Win, Away Win, Double Chance, DNB)
 */
export class MatchAnalysisEngine {

  /**
   * 1. Team Performance Analyzer
   */
  public static analyzeTeamPerformance(team: TeamStats, isHomeTeam: boolean): TeamPerformanceSummary {
    const totalPlayed = team.played || 0;
    const winRateOverall = totalPlayed > 0 ? Math.round((team.wins / totalPlayed) * 100) : 0;
    const recent5 = team.recentForm ? team.recentForm.slice(-5) : [];
    const recent10 = team.recentForm ? team.recentForm.slice(-10) : [];

    const wins5 = recent5.filter(r => r === 'W').length;
    const draws5 = recent5.filter(r => r === 'D').length;
    
    const winRate5 = recent5.length > 0 ? Math.round((wins5 / recent5.length) * 100) : 0;
    const points5 = (wins5 * 3) + draws5;
    const pointsPerMatch5 = recent5.length > 0 ? parseFloat((points5 / recent5.length).toFixed(2)) : 0;

    const avgGoalsScored = totalPlayed > 0 ? parseFloat((team.goalsFor / totalPlayed).toFixed(2)) : 0;
    const avgGoalsConceded = totalPlayed > 0 ? parseFloat((team.goalsAgainst / totalPlayed).toFixed(2)) : 0;

    // Home vs Away specific metrics
    const homeGamesCount = Math.max(1, Math.round(totalPlayed / 2));
    const homeGoalsScoredAvg = team.homeGoalsFor != null ? parseFloat((team.homeGoalsFor / homeGamesCount).toFixed(2)) : parseFloat((avgGoalsScored * 1.15).toFixed(2));
    const homeGoalsConcededAvg = team.homeGoalsAgainst != null ? parseFloat((team.homeGoalsAgainst / homeGamesCount).toFixed(2)) : parseFloat((avgGoalsConceded * 0.85).toFixed(2));
    const awayGoalsScoredAvg = team.awayGoalsFor != null ? parseFloat((team.awayGoalsFor / homeGamesCount).toFixed(2)) : parseFloat((avgGoalsScored * 0.85).toFixed(2));
    const awayGoalsConcededAvg = team.awayGoalsAgainst != null ? parseFloat((team.awayGoalsAgainst / homeGamesCount).toFixed(2)) : parseFloat((avgGoalsConceded * 1.15).toFixed(2));

    const homeWinRate = isHomeTeam ? Math.min(95, Math.max(10, winRateOverall + 12)) : Math.max(10, winRateOverall - 8);
    const awayWinRate = !isHomeTeam ? Math.max(10, winRateOverall - 8) : Math.min(90, winRateOverall + 8);

    return {
      teamName: team.name,
      last5Form: recent5 as ('W' | 'D' | 'L')[],
      last10Form: recent10 as ('W' | 'D' | 'L')[],
      winRate5: winRate5,
      winRate10: recent10.length > 0 ? Math.round((recent10.filter(r => r === 'W').length / recent10.length) * 100) : winRateOverall,
      pointsPerMatch5: pointsPerMatch5,
      avgGoalsScored5: avgGoalsScored,
      avgGoalsConceded5: avgGoalsConceded,
      homeWinRate: homeWinRate,
      awayWinRate: awayWinRate,
      homeGoalsScoredAvg: homeGoalsScoredAvg,
      homeGoalsConcededAvg: homeGoalsConcededAvg,
      awayGoalsScoredAvg: awayGoalsScoredAvg,
      awayGoalsConcededAvg: awayGoalsConcededAvg,
      cleanSheetRate: team.cleanSheetRate || 0,
      failedToScoreRate: team.failedToScoreRate || 0,
      xGAvg: team.xGFor || 0,
      xGAAvg: team.xGAgainst || 0
    };
  }

  /**
   * 2 & 3. Market Evaluation Engine with Statistical Confidence Engine
   */
  public static evaluateAllMarkets(match: MatchFixture): {
    marketRankings: MarketConfidence[];
    performanceAnalysis: MatchPerformanceAnalysis;
  } {
    const homePerf = this.analyzeTeamPerformance(match.homeTeam, true);
    const awayPerf = this.analyzeTeamPerformance(match.awayTeam, false);

    // H2H Analysis
    const h2h = match.headToHead || [];
    let h2hHomeWins = 0;
    let h2hDraws = 0;
    let h2hAwayWins = 0;
    let h2hTotalGoals = 0;
    let h2hBttsCount = 0;

    h2h.forEach(record => {
      if (record.homeScore > record.awayScore) h2hHomeWins++;
      else if (record.homeScore < record.awayScore) h2hAwayWins++;
      else h2hDraws++;
      
      h2hTotalGoals += (record.homeScore + record.awayScore);
      if (record.homeScore > 0 && record.awayScore > 0) h2hBttsCount++;
    });

    const h2hSummary = {
      totalPlayed: h2h.length,
      homeWins: h2hHomeWins,
      draws: h2hDraws,
      awayWins: h2hAwayWins,
      avgTotalGoals: h2h.length > 0 ? parseFloat((h2hTotalGoals / h2h.length).toFixed(2)) : 2.5,
      bttsRate: h2h.length > 0 ? Math.round((h2hBttsCount / h2h.length) * 100) : 50
    };

    // Statistical Confidence Factors
    const combinedXg = match.homeTeam.xGFor + match.awayTeam.xGFor;
    const combinedXga = match.homeTeam.xGAgainst + match.awayTeam.xGAgainst;
    const homeAdvantageScore = Math.min(95, Math.max(50, Math.round(homePerf.homeWinRate + 15)));
    
    // 1. OVER 1.5 GOALS
    const over15Prob = Math.min(96, Math.max(70, Math.round(
      (combinedXg > 3.0 ? 92 : combinedXg > 2.4 ? 87 : 80) * 0.4 +
      (100 - match.homeTeam.failedToScoreRate) * 0.3 +
      (100 - match.awayTeam.failedToScoreRate) * 0.3
    )));
    const over15Confidence = Math.min(96, Math.max(72, Math.round(over15Prob * 0.98)));

    // 2. OVER 2.5 GOALS
    const over25Prob = Math.min(88, Math.max(40, Math.round(
      (combinedXg / 3.4) * 65 + (h2hSummary.avgTotalGoals >= 2.5 ? 15 : 5)
    )));
    const over25Confidence = Math.min(90, Math.max(45, Math.round(over25Prob * 0.95)));

    // 3. BOTH TEAMS TO SCORE (BTTS)
    const bttsProb = Math.min(90, Math.max(40, Math.round(
      ((100 - match.homeTeam.failedToScoreRate) + (100 - match.awayTeam.failedToScoreRate)) / 2 - 5 + (h2hSummary.bttsRate * 0.1)
    )));
    const bttsConfidence = Math.min(88, Math.max(42, Math.round(bttsProb * 0.94)));

    // 4. HOME WIN (1)
    const homeWinProb = Math.min(88, Math.max(30, Math.round((1 / match.odds.homeWin) * 88)));
    const homeWinConfidence = Math.min(90, Math.max(35, Math.round(
      (homeWinProb * 0.4) + (homePerf.winRate5 * 0.3) + (homeAdvantageScore * 0.3)
    )));

    // 5. AWAY WIN (2)
    const awayWinProb = Math.min(80, Math.max(15, Math.round((1 / match.odds.awayWin) * 88)));
    const awayWinConfidence = Math.min(85, Math.max(20, Math.round(
      (awayWinProb * 0.4) + (awayPerf.winRate5 * 0.3) + ((100 - homeAdvantageScore) * 0.3)
    )));

    // 6. DOUBLE CHANCE (1X)
    const rawDrawProb = Math.min(40, Math.max(15, Math.round((1 / match.odds.draw) * 88)));
    const dc1xProb = Math.min(95, Math.max(65, homeWinProb + rawDrawProb));
    const dc1xConfidence = Math.min(95, Math.max(68, Math.round(dc1xProb * 0.97)));

    // 7. DOUBLE CHANCE (X2)
    const dcX2Prob = Math.min(90, Math.max(45, awayWinProb + rawDrawProb));
    const dcX2Confidence = Math.min(92, Math.max(48, Math.round(dcX2Prob * 0.96)));

    // 8. DOUBLE CHANCE (12)
    const dc12Prob = Math.min(92, Math.max(60, homeWinProb + awayWinProb));
    const dc12Confidence = Math.min(90, Math.max(62, Math.round(dc12Prob * 0.95)));

    // 9. DRAW NO BET HOME (DNB 1)
    const dnbHomeProb = Math.min(92, Math.max(55, Math.round(homeWinProb + (rawDrawProb * 0.5))));
    const dnbHomeConfidence = Math.min(91, Math.max(58, Math.round(dnbHomeProb * 0.96)));

    // 10. HOME TEAM OVER 1.5 GOALS
    const homeScoreProb = Math.min(96, Math.max(65, Math.round(100 - (match.homeTeam.failedToScoreRate * 0.6) - (match.awayTeam.cleanSheetRate * 0.4))));
    const homeScoreConfidence = Math.min(95, Math.max(68, Math.round(homeScoreProb * 0.97)));

    // Helper to determine risk tier
    const getRiskTier = (confidence: number) => {
      if (confidence >= 85) return 'RIESGO_CONTROLADO';
      if (confidence >= 78) return 'RIESGO_BAJO';
      if (confidence >= 68) return 'RIESGO_MEDIO';
      return 'RIESGO_ALTO';
    };

    const perfAnalysis = {
      homePerformance: homePerf,
      awayPerformance: awayPerf,
      h2hSummary: h2hSummary,
      confidenceMetrics: {
        formWeight: 25,
        goalTrendWeight: 30,
        homeAdvantageWeight: 20,
        standingWeight: 15,
        h2hWeight: 10
      }
    };

    const sortedMarkets = MarketEvaluationEngine.evaluateAllMarkets(match, perfAnalysis);

    return {
      marketRankings: sortedMarkets,
      performanceAnalysis: perfAnalysis
    };
  }

  /**
   * Builds the comprehensive AIAnalysisReport for a match
   */
  public static generateAnalysisReport(match: MatchFixture, conservativeThreshold: number = 80): AIAnalysisReport {
    const { marketRankings, performanceAnalysis } = this.evaluateAllMarkets(match);
    const topOpportunity = marketRankings.length > 0 ? marketRankings[0] : null;

    const xgModel = ExpectedGoalsEngine.calculate(match, performanceAnalysis);
    const probs = xgModel.probabilities;

    const topScores: { score: string; probability: number }[] = [];
    for (let i = 0; i <= 4; i++) {
      for (let j = 0; j <= 4; j++) {
        topScores.push({
          score: `${i} - ${j}`,
          probability: Math.round(xgModel.matrix[i][j] * 100)
        });
      }
    }
    topScores.sort((a, b) => b.probability - a.probability);

    return {
      matchId: match.id,
      generatedAt: new Date().toISOString(),
      matchOverview: `Análisis avanzado de rendimiento para ${match.homeTeam.name} vs ${match.awayTeam.name} (${match.league}). El motor procesó métricas de forma (últimos 5 y 10 partidos), rendimiento de local/visitante, tendencias de xG y 9+ mercados probabilísticos.`,
      tacticalBreakdown: {
        homeStyle: `${match.homeTeam.name} promedia ${match.homeTeam.avgPossession}% de posesión, ${performanceAnalysis.homePerformance.homeGoalsScoredAvg} goles/partido como local y ${match.homeTeam.xGFor} xG.`,
        awayStyle: `${match.awayTeam.name} promedia ${performanceAnalysis.awayPerformance.awayGoalsScoredAvg} goles/salida y concede un xGA de ${match.awayTeam.xGAgainst}.`,
        keyTacticalClash: `Presión ofensiva de ${match.homeTeam.name} (${match.homeTeam.avgCorners} córneres/pj) frente al contragolpe de ${match.awayTeam.name}.`
      },
      probabilisticModel: {
        homeWinProb: probs.homeWin,
        drawProb: probs.draw,
        awayWinProb: probs.awayWin,
        expectedGoalsHome: xgModel.lambdaHome,
        expectedGoalsAway: xgModel.muAway,
        mostLikelyScores: topScores.slice(0, 3)
      },
      marketRankings: marketRankings,
      topOpportunity: topOpportunity,
      keyFactors: [
        { 
          bullet: `${match.homeTeam.name}: ${performanceAnalysis.homePerformance.winRate5}% victorias en últimos 5 partidos y ${performanceAnalysis.homePerformance.pointsPerMatch5} pts/pj.`, 
          impact: 'POSITIVE' 
        },
        { 
          bullet: `${match.awayTeam.name}: anotó en el ${100 - match.awayTeam.failedToScoreRate}% de sus salidas.`, 
          impact: 'POSITIVE' 
        },
        { 
          bullet: `H2H histórico: ${performanceAnalysis.h2hSummary.homeWins} victorias de ${match.homeTeam.name}, ${performanceAnalysis.h2hSummary.draws} empates, ${performanceAnalysis.h2hSummary.awayWins} de ${match.awayTeam.name}.`, 
          impact: 'NEUTRAL' 
        }
      ],
      verdict: `El modelo estadístico destaca "${topOpportunity?.marketName}" como la opción con mayor nivel de confianza (${topOpportunity?.confidenceScore}% de estabilidad).`,
      conservativeThreshold: conservativeThreshold,
      performanceAnalysis: performanceAnalysis,
      dqi: DataQualityEngine.calculateDQI(match),
      overallModelConfidence: Math.min(98, Math.max(40, Math.round(
        0.6 * DataQualityEngine.calculateDQI(match).score + 0.4 * (topOpportunity ? topOpportunity.modelConfidence || 80 : 80)
      ))),
      overallDataQuality: DataQualityEngine.calculateDQI(match).score,
      reliabilityWarnings: DataQualityEngine.calculateDQI(match).warningMessage ? [DataQualityEngine.calculateDQI(match).warningMessage!] : []
    };
  }
}
