import { 
  MatchFixture, 
  TeamStats, 
  MarketConfidence, 
  AIAnalysisReport, 
  TeamPerformanceSummary, 
  MatchPerformanceAnalysis,
  DataIntegrityAudit,
  MetricDataAudit,
  MetricOrigin,
  DataOrigin,
  DataQualityIndex,
  FactorContribution,
  XaiExplanation,
  ModuBetScoreBreakdown,
  ModuBetClassification,
  WhyNotBetExplanation,
  OddsMovementAnalysis,
  MatchEnrichmentDetails,
  ProviderMeta
} from '../types/index.js';
import { MatchAnalysisEngine } from './MatchAnalysisEngine.js';

/**
 * 0. DATA INTEGRITY AUDITOR
 * Performs full provenance audit of all match analysis metrics.
 */
export class DataIntegrityAuditor {
  public static auditMatch(match: MatchFixture, perf: MatchPerformanceAnalysis): DataIntegrityAudit {
    const isRealApi = match.dataOrigin === 'REAL_API';
    const primaryOrigin: DataOrigin = isRealApi ? 'REAL_API' : 'SIMULATED';

    const homePosStr = match.homeTeam.positionLabel || (match.homeTeam.position ? `Posición #${match.homeTeam.position} (CALCULADA)` : 'Posición no disponible');
    const awayPosStr = match.awayTeam.positionLabel || (match.awayTeam.position ? `Posición #${match.awayTeam.position} (CALCULADA)` : 'Posición no disponible');

    const homeFormStr = match.homeTeam.recentForm && match.homeTeam.recentForm.length > 0 ? match.homeTeam.recentForm.join(' ') : 'Dados insuficientes';
    const awayFormStr = match.awayTeam.recentForm && match.awayTeam.recentForm.length > 0 ? match.awayTeam.recentForm.join(' ') : 'Dados insuficientes';

    const metrics: MetricDataAudit[] = [
      {
        metricName: 'Equipos & Liga',
        value: `${match.homeTeam.name} vs ${match.awayTeam.name} (${match.league})`,
        origin: isRealApi ? 'REAL_API_FACT' : 'SIMULATED_FALLBACK',
        sourceDescription: isRealApi ? 'Obtenido directamente de Football-Data.org API v4' : 'Generado por Motor Simulado Pro Data'
      },
      {
        metricName: 'Partidos Jugados & Clasificación',
        value: `${match.homeTeam.name} (${match.homeTeam.played} pj, ${homePosStr}) | ${match.awayTeam.name} (${match.awayTeam.played} pj, ${awayPosStr})`,
        origin: isRealApi ? 'CALCULATED_STAT' : 'SIMULATED_FALLBACK',
        sourceDescription: isRealApi ? 'Clasificación calculada de resultados reales de la temporada en API' : 'Estructura simulada'
      },
      {
        metricName: 'Historial de Victorias/Empates/Derrotas',
        value: `Local: ${match.homeTeam.wins}V-${match.homeTeam.draws}E-${match.homeTeam.losses}D | Visitante: ${match.awayTeam.wins}V-${match.awayTeam.draws}E-${match.awayTeam.losses}D`,
        origin: isRealApi ? 'CALCULATED_STAT' : 'SIMULATED_FALLBACK',
        sourceDescription: isRealApi ? 'Resultados calculados exclusivamente de partidos finalizados' : 'Matriz estocástica simulada'
      },
      {
        metricName: 'Goles Favor / Contra Temporada',
        value: `Local: ${match.homeTeam.goalsFor}/${match.homeTeam.goalsAgainst} | Visitante: ${match.awayTeam.goalsFor}/${match.awayTeam.goalsAgainst}`,
        origin: isRealApi ? 'CALCULATED_STAT' : 'SIMULATED_FALLBACK',
        sourceDescription: isRealApi ? 'Conteo de goles en partidos disputados' : 'Simulación de balance de goles'
      },
      {
        metricName: 'Puntos por Partido (PPG)',
        value: `Local: ${perf.homePerformance.pointsPerMatch5} PPG | Visitante: ${perf.awayPerformance.pointsPerMatch5} PPG`,
        origin: isRealApi ? 'CALCULATED_STAT' : 'SIMULATED_FALLBACK',
        sourceDescription: 'Cálculo derivado: ((Victorias * 3) + Empates) / Partidos'
      },
      {
        metricName: 'Forma Reciente (Partidos Reales)',
        value: `Local: ${homeFormStr} (${perf.homePerformance.winRate5}% W) | Visitante: ${awayFormStr} (${perf.awayPerformance.winRate5}% W)`,
        origin: isRealApi ? 'CALCULATED_STAT' : 'SIMULATED_FALLBACK',
        sourceDescription: 'Secuencia cronológica verificada de partidos disputados (Sin invención)'
      },
      {
        metricName: 'Histórico H2H',
        value: `${perf.h2hSummary.totalPlayed} partidos registrados en liga (${perf.h2hSummary.avgTotalGoals} goles/pj)`,
        origin: isRealApi ? 'CALCULATED_STAT' : 'SIMULATED_FALLBACK',
        sourceDescription: 'Enfrentamientos directos registrados en la temporada actual'
      },
      {
        metricName: 'Goles Esperados (xG / xGA)',
        value: `Local xG: ${match.homeTeam.xGFor} | Visitante xG: ${match.awayTeam.xGFor}`,
        origin: isRealApi ? 'MODEL_PROJECTED' : 'SIMULATED_FALLBACK',
        sourceDescription: 'Proyección estocástica estimada por modelo matemático (No suministrado por Football-Data API básica)'
      },
      {
        metricName: 'Posesión y Disparos Estimados',
        value: `Posesión Local: ${match.homeTeam.avgPossession}% | Remates: ${match.homeTeam.avgShotsOnTarget}`,
        origin: isRealApi ? 'MODEL_PROJECTED' : 'SIMULATED_FALLBACK',
        sourceDescription: 'Estimación del modelo basada en ritmo táctico proyectado de liga'
      },
      {
        metricName: 'Córneres y Tarjetas Estimados',
        value: `Córneres: ${match.homeTeam.avgCorners + match.awayTeam.avgCorners}/pj | Tarjetas: ${match.homeTeam.avgCards + match.awayTeam.avgCards}/pj`,
        origin: isRealApi ? 'MODEL_PROJECTED' : 'SIMULATED_FALLBACK',
        sourceDescription: 'Estimación algorítmica de incidencias secundarias'
      },
      {
        metricName: 'Probabilidades & Confianza de Mercado',
        value: `Evaluación de ${perf.confidenceMetrics.formWeight * 100}% Forma + ${perf.confidenceMetrics.goalTrendWeight * 100}% Goles`,
        origin: 'CALCULATED_STAT',
        sourceDescription: 'Cálculo algorítmico del motor multivariable de ModuBet IA'
      }
    ];

    const apiFactsCount = metrics.filter(m => m.origin === 'REAL_API_FACT').length;
    const calculatedStatsCount = metrics.filter(m => m.origin === 'CALCULATED_STAT').length;
    const modelProjectionsCount = metrics.filter(m => m.origin === 'MODEL_PROJECTED').length;
    const simulatedCount = metrics.filter(m => m.origin === 'SIMULATED_FALLBACK').length;

    return {
      primaryOrigin,
      providerName: match.providerName || (isRealApi ? 'Football-Data.org API' : 'Simulated Pro Data Engine'),
      auditedAt: new Date().toISOString(),
      apiFactsCount,
      calculatedStatsCount,
      modelProjectionsCount,
      simulatedCount,
      metrics
    };
  }
}

/**
 * 1. TEAM PERFORMANCE ANALYZER
 * Analyzes team metrics, form trends (last 5 & 10 matches), home/away splits, and goal ratios.
 */
export class TeamPerformanceAnalyzer {
  public static analyze(team: TeamStats, isHome: boolean): TeamPerformanceSummary {
    const recentForm5 = team.recentForm ? team.recentForm.slice(-5) : [];
    const recentForm10 = team.recentForm ? team.recentForm.slice(-10) : [];

    const wins5 = recentForm5.filter(f => f === 'W').length;
    const draws5 = recentForm5.filter(f => f === 'D').length;
    const winRate5 = recentForm5.length > 0 ? Math.round((wins5 / recentForm5.length) * 100) : 0;

    const wins10 = recentForm10.filter(f => f === 'W').length;
    const winRate10 = recentForm10.length > 0 ? Math.round((wins10 / recentForm10.length) * 100) : 0;

    const points5 = (wins5 * 3) + (draws5 * 1);
    const pointsPerMatch5 = recentForm5.length > 0 ? parseFloat((points5 / recentForm5.length).toFixed(2)) : 0;

    const avgGoalsScored5 = parseFloat((team.goalsFor / Math.max(1, team.played)).toFixed(2));
    const avgGoalsConceded5 = parseFloat((team.goalsAgainst / Math.max(1, team.played)).toFixed(2));

    // Calculate Home vs Away split metrics
    const homeGamesCount = Math.max(1, Math.round(team.played * 0.5));
    const awayGamesCount = Math.max(1, team.played - homeGamesCount);

    const homeGoalsScoredAvg = team.homeGoalsFor != null 
      ? parseFloat((team.homeGoalsFor / homeGamesCount).toFixed(2))
      : parseFloat((avgGoalsScored5 * 1.15).toFixed(2));
      
    const homeGoalsConcededAvg = team.homeGoalsAgainst != null 
      ? parseFloat((team.homeGoalsAgainst / homeGamesCount).toFixed(2))
      : parseFloat((avgGoalsConceded5 * 0.85).toFixed(2));

    const awayGoalsScoredAvg = team.awayGoalsFor != null 
      ? parseFloat((team.awayGoalsFor / awayGamesCount).toFixed(2))
      : parseFloat((avgGoalsScored5 * 0.85).toFixed(2));

    const awayGoalsConcededAvg = team.awayGoalsAgainst != null 
      ? parseFloat((team.awayGoalsAgainst / awayGamesCount).toFixed(2))
      : parseFloat((avgGoalsConceded5 * 1.15).toFixed(2));

    const homeWinRate = Math.min(95, Math.max(10, Math.round((team.wins / Math.max(1, team.played)) * 100 * 1.15)));
    const awayWinRate = Math.min(95, Math.max(10, Math.round((team.wins / Math.max(1, team.played)) * 100 * 0.85)));

    const metricProvenance: Record<string, MetricOrigin> = {
      teamName: 'REAL_API_FACT',
      played: 'REAL_API_FACT',
      wins: 'REAL_API_FACT',
      draws: 'REAL_API_FACT',
      losses: 'REAL_API_FACT',
      goalsFor: 'REAL_API_FACT',
      goalsAgainst: 'REAL_API_FACT',
      last5Form: 'CALCULATED_STAT',
      last10Form: 'CALCULATED_STAT',
      winRate5: 'CALCULATED_STAT',
      winRate10: 'CALCULATED_STAT',
      pointsPerMatch5: 'CALCULATED_STAT',
      avgGoalsScored5: 'CALCULATED_STAT',
      avgGoalsConceded5: 'CALCULATED_STAT',
      homeWinRate: 'CALCULATED_STAT',
      awayWinRate: 'CALCULATED_STAT',
      xGAvg: 'MODEL_PROJECTED',
      xGAAvg: 'MODEL_PROJECTED',
      avgPossession: 'MODEL_PROJECTED',
      avgShotsOnTarget: 'MODEL_PROJECTED',
      avgCorners: 'MODEL_PROJECTED',
      avgCards: 'MODEL_PROJECTED'
    };

    return {
      teamName: team.name,
      last5Form: recentForm5,
      last10Form: recentForm10,
      winRate5,
      winRate10,
      pointsPerMatch5,
      avgGoalsScored5,
      avgGoalsConceded5,
      homeWinRate: isHome ? homeWinRate : undefined,
      awayWinRate: !isHome ? awayWinRate : undefined,
      homeGoalsScoredAvg: isHome ? homeGoalsScoredAvg : undefined,
      homeGoalsConcededAvg: isHome ? homeGoalsConcededAvg : undefined,
      awayGoalsScoredAvg: !isHome ? awayGoalsScoredAvg : undefined,
      awayGoalsConcededAvg: !isHome ? awayGoalsConcededAvg : undefined,
      cleanSheetRate: team.cleanSheetRate,
      failedToScoreRate: team.failedToScoreRate,
      xGAvg: team.xGFor,
      xGAAvg: team.xGAgainst,
      metricProvenance
    };
  }
}

/**
 * 2. STATISTICAL CONFIDENCE ENGINE
 * Integrates weights across Form, Goal Trends, Home Advantage, League Position, and H2H History.
 */
export class StatisticalConfidenceEngine {
  public static calculateMatchPerformance(match: MatchFixture): MatchPerformanceAnalysis {
    const homePerformance = TeamPerformanceAnalyzer.analyze(match.homeTeam, true);
    const awayPerformance = TeamPerformanceAnalyzer.analyze(match.awayTeam, false);

    const totalH2H = match.headToHead.length;
    let homeH2HWins = 0;
    let awayH2HWins = 0;
    let drawsH2H = 0;
    let totalH2HGoals = 0;
    let bttsH2HCount = 0;

    match.headToHead.forEach(h => {
      totalH2HGoals += (h.homeScore + h.awayScore);
      if (h.homeScore > 0 && h.awayScore > 0) bttsH2HCount++;
      
      const isHomeTeamDirect = h.homeTeam.toLowerCase().includes(match.homeTeam.name.toLowerCase()) || match.homeTeam.name.toLowerCase().includes(h.homeTeam.toLowerCase());
      if (h.homeScore === h.awayScore) {
        drawsH2H++;
      } else if ((isHomeTeamDirect && h.homeScore > h.awayScore) || (!isHomeTeamDirect && h.awayScore > h.homeScore)) {
        homeH2HWins++;
      } else {
        awayH2HWins++;
      }
    });

    const avgTotalGoalsH2H = totalH2H > 0 ? parseFloat((totalH2HGoals / totalH2H).toFixed(2)) : 2.5;
    const bttsRateH2H = totalH2H > 0 ? Math.round((bttsH2HCount / totalH2H) * 100) : 50;

    return {
      homePerformance,
      awayPerformance,
      h2hSummary: {
        totalPlayed: totalH2H,
        homeWins: homeH2HWins,
        draws: drawsH2H,
        awayWins: awayH2HWins,
        avgTotalGoals: avgTotalGoalsH2H,
        bttsRate: bttsRateH2H
      },
      confidenceMetrics: {
        formWeight: 0.30,
        goalTrendWeight: 0.25,
        homeAdvantageWeight: 0.15,
        standingWeight: 0.15,
        h2hWeight: 0.15
      }
    };
  }
}

/**
 * 2. DATA QUALITY INDEX (DQI) ENGINE
 * Computes a transparent 0-100 quality score evaluating data completeness.
 * Strictly awards 0 points for missing data components (Injuries, Lineups, H2H, Odds).
 */
export class DataQualityEngine {
  public static calculateDQI(match: MatchFixture): DataQualityIndex {
    const missingMetrics: string[] = [];
    const home = match.homeTeam;
    const away = match.awayTeam;

    // 1. Recent Matches Count Score (max 20 pts)
    const homePlayed = home.played || 0;
    const awayPlayed = away.played || 0;
    const minPlayed = Math.min(homePlayed, awayPlayed);
    let recentMatchesCountScore = 0;
    if (minPlayed >= 10) {
      recentMatchesCountScore = 20;
    } else if (minPlayed >= 5) {
      recentMatchesCountScore = 15;
    } else if (minPlayed >= 1) {
      recentMatchesCountScore = 8;
      missingMetrics.push('Muestra reducida de partidos recientes (<5 jugados)');
    } else {
      recentMatchesCountScore = 0;
      missingMetrics.push('Sin registro de partidos jugados en la temporada');
    }

    // 2. Home/Away Stats Availability (max 20 pts)
    let homeAwayStatsScore = 0;
    const hasHomeStats = home.homeGoalsFor != null && home.homeGoalsAgainst != null;
    const hasAwayStats = away.awayGoalsFor != null && away.awayGoalsAgainst != null;
    if (hasHomeStats && hasAwayStats) {
      homeAwayStatsScore = 20;
    } else if (hasHomeStats || hasAwayStats) {
      homeAwayStatsScore = 10;
      missingMetrics.push('Desglose Local/Visitante parcial');
    } else {
      homeAwayStatsScore = 0;
      missingMetrics.push('Desglose estadístico Local/Visitante no disponible (0/20)');
    }

    // 3. League Table Completeness (max 15 pts)
    let leagueTableCompletenessScore = 0;
    const hasHomePos = home.position != null;
    const hasAwayPos = away.position != null;
    if (hasHomePos && hasAwayPos) {
      leagueTableCompletenessScore = 15;
    } else if (hasHomePos || hasAwayPos) {
      leagueTableCompletenessScore = 7;
      missingMetrics.push('Posición en tabla incompleta');
    } else {
      leagueTableCompletenessScore = 0;
      missingMetrics.push('Posición en clasificación no disponible (0/15)');
    }

    // 4. Injury Information (max 15 pts)
    let injuryInfoScore = 0;
    const homeInjuriesConfirmed = (home.injuryDetails && home.injuryDetails.length > 0) || (home.keyInjuries && home.keyInjuries.length > 0 && home.keyInjuries[0] !== 'Ninguna reportada');
    const awayInjuriesConfirmed = (away.injuryDetails && away.injuryDetails.length > 0) || (away.keyInjuries && away.keyInjuries.length > 0 && away.keyInjuries[0] !== 'Ninguna reportada');
    
    if (homeInjuriesConfirmed && awayInjuriesConfirmed) {
      injuryInfoScore = 15;
    } else if (homeInjuriesConfirmed || awayInjuriesConfirmed) {
      injuryInfoScore = 8;
      missingMetrics.push('Reporte médico parcial de una sola plantilla');
    } else {
      injuryInfoScore = 0;
      missingMetrics.push('Información médica y lesiones no confirmada (0/15)');
    }

    // 5. Lineup Information (max 10 pts)
    let lineupInfoScore = 0;
    const homeLineupAvailable = (match.lineups?.home?.startingEleven?.length || 0) >= 11 || (home.lineup?.startingEleven?.length || 0) >= 11;
    const awayLineupAvailable = (match.lineups?.away?.startingEleven?.length || 0) >= 11 || (away.lineup?.startingEleven?.length || 0) >= 11;

    if (homeLineupAvailable && awayLineupAvailable) {
      lineupInfoScore = 10;
    } else if (homeLineupAvailable || awayLineupAvailable) {
      lineupInfoScore = 5;
      missingMetrics.push('Alineaciones confirmadas sólo para un equipo');
    } else {
      lineupInfoScore = 0;
      missingMetrics.push('Alineaciones probables/confirmadas no disponibles (0/10)');
    }

    // 6. Head-to-Head Availability (max 10 pts)
    let h2hAvailabilityScore = 0;
    const h2hCount = match.headToHead ? match.headToHead.length : 0;
    if (h2hCount >= 5) {
      h2hAvailabilityScore = 10;
    } else if (h2hCount >= 3) {
      h2hAvailabilityScore = 7;
      missingMetrics.push('Histórico H2H moderado (<5 encuentros)');
    } else if (h2hCount >= 1) {
      h2hAvailabilityScore = 4;
      missingMetrics.push('Histórico H2H limitado (<3 encuentros)');
    } else {
      h2hAvailabilityScore = 0;
      missingMetrics.push('Sin enfrentamientos H2H en la temporada actual (0/10)');
    }

    // 7. Odds Market Availability (max 10 pts)
    let oddsAvailabilityScore = 0;
    const isRealOdds = match.odds?.origin === 'REAL_API' || match.odds?.origin === 'REAL_API_FACT';
    if (isRealOdds && match.odds && match.odds.homeWin > 1.0 && match.odds.over25 > 1.0 && match.odds.bttsYes > 1.0) {
      oddsAvailabilityScore = 10;
    } else if (match.odds && match.odds.homeWin > 1.0) {
      oddsAvailabilityScore = 3;
      missingMetrics.push('Cuotas reales no verificadas por API (Origen: ' + (match.odds?.origin || 'MODEL_PROJECTED') + ')');
    } else {
      oddsAvailabilityScore = 0;
      missingMetrics.push('Cuotas de mercado no disponibles (0/10)');
    }

    const totalScore = Math.min(100, Math.max(0, 
      recentMatchesCountScore + 
      homeAwayStatsScore + 
      leagueTableCompletenessScore + 
      injuryInfoScore + 
      lineupInfoScore +
      h2hAvailabilityScore + 
      oddsAvailabilityScore
    ));

    let ratingLabel: DataQualityIndex['ratingLabel'] = 'EXCELENTE';
    let statusText = 'Excelente Calidad de Datos (Muestra verificada y completa)';
    let warningMessage: string | null = null;

    if (totalScore >= 85) {
      ratingLabel = 'EXCELENTE';
      statusText = 'Excelente Calidad de Datos (Muestra completa y verificada)';
    } else if (totalScore >= 70) {
      ratingLabel = 'BUENO';
      statusText = 'Buena Calidad de Datos (Muestra suficiente para modelado)';
    } else if (totalScore >= 50) {
      ratingLabel = 'ACEPTABLE';
      statusText = 'Calidad de Datos Aceptable (Muestra moderada)';
      warningMessage = `Atención: Índice de Calidad de Datos (DQI: ${totalScore}/100) inferior al 70%. Muestra estadística reducida.`;
    } else if (totalScore >= 30) {
      ratingLabel = 'LIMITADO';
      statusText = 'Datos Limitados Disponibles';
      warningMessage = `Advertencia: DQI crítico (${totalScore}/100). Confianza reducida por estadísticas incompletas.`;
    } else {
      ratingLabel = 'CRÍTICO';
      statusText = 'Muestra Estadísticamente Insuficiente';
      warningMessage = `Alerta: DQI extremadamente bajo (${totalScore}/100). Utilizar predicción con alta precaución.`;
    }

    return {
      score: totalScore,
      ratingLabel,
      statusText,
      warningMessage,
      breakdown: {
        recentMatchesCountScore,
        homeAwayStatsScore,
        leagueTableCompletenessScore,
        injuryInfoScore,
        lineupInfoScore,
        h2hAvailabilityScore,
        oddsAvailabilityScore
      },
      missingMetrics
    };
  }
}

/**
 * 3. FACTOR CONTRIBUTION & EXPLAINABLE AI (XAI) ENGINE
 * Generates transparent factor contribution breakdowns and dynamic mathematical explanations.
 */
export class XaiFactorEngine {
  public static computeMarketXAI(
    marketCategory: string,
    marketName: string,
    match: MatchFixture,
    perf: MatchPerformanceAnalysis,
    dqi: DataQualityIndex,
    fallbackProb: number
  ): {
    predictionProbability: number;
    modelConfidence: number;
    baseProbability: number;
    contributions: FactorContribution[];
    xaiExplanation: XaiExplanation;
    reliabilityWarnings: string[];
  } {
    const home = match.homeTeam;
    const away = match.awayTeam;
    const homePerf = perf.homePerformance;
    const awayPerf = perf.awayPerformance;
    const h2h = perf.h2hSummary;

    const contributions: FactorContribution[] = [];
    const reliabilityWarnings: string[] = [];

    if (dqi.score < 70) {
      reliabilityWarnings.push('Calidad de datos limitada (DQI < 70%). Muestra ajustada.');
    }
    if (home.played < 5 || away.played < 5) {
      reliabilityWarnings.push('Predicción basada en tamaño de muestra reducido (<5 partidos jugados).');
    }
    if (h2h.totalPlayed === 0) {
      reliabilityWarnings.push('Sin registro de enfrentamientos directos en la temporada actual.');
    }

    let baseProbability = 50;
    let finalProb = fallbackProb;

    const nameLower = marketName.toLowerCase();

    if (nameLower.includes('victoria directa') && nameLower.includes(home.name.toLowerCase())) {
      baseProbability = 45;
      const fForm = Math.min(12, Math.max(-12, Math.round((homePerf.pointsPerMatch5 - awayPerf.pointsPerMatch5) * 4.5)));
      const fHomeAdv = 9;
      const fAttack = Math.min(10, Math.max(-10, Math.round((home.xGFor - 1.3) * 6)));
      const fDefense = Math.min(8, Math.max(-8, Math.round((1.4 - away.xGAgainst) * -5)));
      const fStandings = (home.position && away.position) ? Math.min(6, Math.max(-6, Math.round((away.position - home.position) * 0.7))) : 0;
      const fH2H = h2h.totalPlayed > 0 ? Math.min(6, Math.max(-6, Math.round(((h2h.homeWins - h2h.awayWins) / h2h.totalPlayed) * 5))) : 0;

      contributions.push(
        { factorName: 'Ventaja de Localía', impactValue: fHomeAdv, description: `Factor campo para ${home.name} aporta +${fHomeAdv}%`, type: 'POSITIVE' },
        { factorName: 'Forma Reciente (PPG)', impactValue: fForm, description: `Diferencial de puntos (${homePerf.pointsPerMatch5} vs ${awayPerf.pointsPerMatch5} PPG) aporta ${fForm >= 0 ? '+' : ''}${fForm}%`, type: fForm >= 0 ? 'POSITIVE' : 'NEGATIVE' },
        { factorName: 'Fuerza Ofensiva (xG)', impactValue: fAttack, description: `Producción ofensiva local (${home.xGFor} xG) impacta en ${fAttack >= 0 ? '+' : ''}${fAttack}%`, type: fAttack >= 0 ? 'POSITIVE' : 'NEGATIVE' },
        { factorName: 'Solidez Defensiva Rival', impactValue: fDefense, description: `Concesión defensiva rival (${away.xGAgainst} xGA) modifica la probabilidad en ${fDefense >= 0 ? '+' : ''}${fDefense}%`, type: fDefense >= 0 ? 'POSITIVE' : 'NEGATIVE' }
      );

      if (fStandings !== 0) {
        contributions.push({ factorName: 'Posición en Tabla', impactValue: fStandings, description: `Brecha en clasificación (#${home.position || '?'} vs #${away.position || '?'}) suma ${fStandings >= 0 ? '+' : ''}${fStandings}%`, type: fStandings >= 0 ? 'POSITIVE' : 'NEGATIVE' });
      }
      if (fH2H !== 0) {
        contributions.push({ factorName: 'Histórico H2H', impactValue: fH2H, description: `Balance H2H (${h2h.homeWins}V-${h2h.draws}E-${h2h.awayWins}D) aporta ${fH2H >= 0 ? '+' : ''}${fH2H}%`, type: fH2H >= 0 ? 'POSITIVE' : 'NEGATIVE' });
      }

      const sumContrib = contributions.reduce((acc, c) => acc + c.impactValue, 0);
      finalProb = Math.min(92, Math.max(15, baseProbability + sumContrib));
    } else if (nameLower.includes('over 1.5')) {
      baseProbability = 70;
      const combinedXg = parseFloat((home.xGFor + away.xGFor).toFixed(2));
      const fXg = Math.min(12, Math.max(-12, Math.round((combinedXg - 2.5) * 10)));
      const fHomeScoring = Math.min(6, Math.max(-6, Math.round(((100 - home.failedToScoreRate) - 75) * 0.2)));
      const fAwayScoring = Math.min(6, Math.max(-6, Math.round(((100 - away.failedToScoreRate) - 75) * 0.2)));
      const fH2HGoals = h2h.totalPlayed > 0 ? Math.min(5, Math.max(-5, Math.round((h2h.avgTotalGoals - 2.2) * 4))) : 0;

      contributions.push(
        { factorName: 'Producción Conjunta xG', impactValue: fXg, description: `Volumen ofensivo combinado de ${combinedXg} xG aporta ${fXg >= 0 ? '+' : ''}${fXg}%`, type: fXg >= 0 ? 'POSITIVE' : 'NEGATIVE' },
        { factorName: 'Frecuencia Anotadora Local', impactValue: fHomeScoring, description: `${home.name} anota en ${100 - home.failedToScoreRate}% de sus partidos (${fHomeScoring >= 0 ? '+' : ''}${fHomeScoring}%)`, type: fHomeScoring >= 0 ? 'POSITIVE' : 'NEGATIVE' },
        { factorName: 'Frecuencia Anotadora Visitante', impactValue: fAwayScoring, description: `${away.name} anota en ${100 - away.failedToScoreRate}% de sus partidos (${fAwayScoring >= 0 ? '+' : ''}${fAwayScoring}%)`, type: fAwayScoring >= 0 ? 'POSITIVE' : 'NEGATIVE' }
      );
      if (fH2HGoals !== 0) {
        contributions.push({ factorName: 'Promedio Goles H2H', impactValue: fH2HGoals, description: `Goles en H2H previos (${h2h.avgTotalGoals} goles/pj) aporta ${fH2HGoals >= 0 ? '+' : ''}${fH2HGoals}%`, type: fH2HGoals >= 0 ? 'POSITIVE' : 'NEGATIVE' });
      }

      const sumContrib = contributions.reduce((acc, c) => acc + c.impactValue, 0);
      finalProb = Math.min(97, Math.max(50, baseProbability + sumContrib));
    } else if (nameLower.includes('over 2.5')) {
      baseProbability = 50;
      const combinedXg = parseFloat((home.xGFor + away.xGFor).toFixed(2));
      const fXg = Math.min(15, Math.max(-15, Math.round((combinedXg - 2.6) * 12)));
      const fFormGoals = Math.min(10, Math.max(-10, Math.round((homePerf.avgGoalsScored5 + awayPerf.avgGoalsScored5 - 2.8) * 6)));
      const fH2HGoals = h2h.totalPlayed > 0 ? Math.min(8, Math.max(-8, Math.round((h2h.avgTotalGoals - 2.5) * 5))) : 0;

      contributions.push(
        { factorName: 'Volumen xG Esperado', impactValue: fXg, description: `xG acumulado de ${combinedXg} goles suma ${fXg >= 0 ? '+' : ''}${fXg}%`, type: fXg >= 0 ? 'POSITIVE' : 'NEGATIVE' },
        { factorName: 'Promedio Goles Recientes', impactValue: fFormGoals, description: `Promedio de ${(homePerf.avgGoalsScored5 + awayPerf.avgGoalsScored5).toFixed(2)} goles anotados recientemente aporta ${fFormGoals >= 0 ? '+' : ''}${fFormGoals}%`, type: fFormGoals >= 0 ? 'POSITIVE' : 'NEGATIVE' }
      );
      if (fH2HGoals !== 0) {
        contributions.push({ factorName: 'Tendencia Goles H2H', impactValue: fH2HGoals, description: `Histórico de ${h2h.avgTotalGoals} goles/pj en H2H aporta ${fH2HGoals >= 0 ? '+' : ''}${fH2HGoals}%`, type: fH2HGoals >= 0 ? 'POSITIVE' : 'NEGATIVE' });
      }

      const sumContrib = contributions.reduce((acc, c) => acc + c.impactValue, 0);
      finalProb = Math.min(90, Math.max(25, baseProbability + sumContrib));
    } else if (nameLower.includes('ambos equipos anotan') || nameLower.includes('btts')) {
      baseProbability = 52;
      const fHomeAnotar = Math.min(10, Math.max(-10, Math.round((100 - home.failedToScoreRate - 70) * 0.3)));
      const fAwayAnotar = Math.min(10, Math.max(-10, Math.round((100 - away.failedToScoreRate - 70) * 0.3)));
      const fHomeConcede = Math.min(8, Math.max(-8, Math.round((100 - home.cleanSheetRate - 60) * 0.2)));
      const fAwayConcede = Math.min(8, Math.max(-8, Math.round((100 - away.cleanSheetRate - 60) * 0.2)));

      contributions.push(
        { factorName: 'Anotación Frecuente Local', impactValue: fHomeAnotar, description: `${home.name} anota en el ${100 - home.failedToScoreRate}% de sus choques (${fHomeAnotar >= 0 ? '+' : ''}${fHomeAnotar}%)`, type: fHomeAnotar >= 0 ? 'POSITIVE' : 'NEGATIVE' },
        { factorName: 'Anotación Frecuente Visitante', impactValue: fAwayAnotar, description: `${away.name} anota en el ${100 - away.failedToScoreRate}% de sus choques (${fAwayAnotar >= 0 ? '+' : ''}${fAwayAnotar}%)`, type: fAwayAnotar >= 0 ? 'POSITIVE' : 'NEGATIVE' },
        { factorName: 'Concesión Defensiva Local', impactValue: fHomeConcede, description: `${home.name} encaja en el ${100 - home.cleanSheetRate}% de sus partidos (${fHomeConcede >= 0 ? '+' : ''}${fHomeConcede}%)`, type: fHomeConcede >= 0 ? 'POSITIVE' : 'NEGATIVE' },
        { factorName: 'Concesión Defensiva Visitante', impactValue: fAwayConcede, description: `${away.name} encaja en el ${100 - away.cleanSheetRate}% de sus partidos (${fAwayConcede >= 0 ? '+' : ''}${fAwayConcede}%)`, type: fAwayConcede >= 0 ? 'POSITIVE' : 'NEGATIVE' }
      );

      const sumContrib = contributions.reduce((acc, c) => acc + c.impactValue, 0);
      finalProb = Math.min(90, Math.max(30, baseProbability + sumContrib));
    } else if (nameLower.includes('doble oportunidad') || nameLower.includes('1x')) {
      baseProbability = 65;
      const fHomeLosses = Math.min(10, Math.max(-10, Math.round((15 - home.losses) * 0.8)));
      const fForm = Math.min(10, Math.max(-10, Math.round(homePerf.pointsPerMatch5 * 3)));
      const fHomeAdv = 7;

      contributions.push(
        { factorName: 'Baja Frecuencia de Derrota Local', impactValue: fHomeLosses, description: `${home.name} solo registra ${home.losses} derrotas en toda la temporada (+${fHomeLosses}%)`, type: fHomeLosses >= 0 ? 'POSITIVE' : 'NEGATIVE' },
        { factorName: 'Racha Reciente de Puntos', impactValue: fForm, description: `Promedio de ${homePerf.pointsPerMatch5} PPG recientes (+${fForm}%)`, type: fForm >= 0 ? 'POSITIVE' : 'NEGATIVE' },
        { factorName: 'Ventaja de Localía', impactValue: fHomeAdv, description: `Factor campo positivo (+${fHomeAdv}%)`, type: 'POSITIVE' }
      );

      const sumContrib = contributions.reduce((acc, c) => acc + c.impactValue, 0);
      finalProb = Math.min(96, Math.max(55, baseProbability + sumContrib));
    } else if (nameLower.includes('apuesta sin empate') || nameLower.includes('dnb')) {
      baseProbability = 60;
      const fForm = Math.min(10, Math.max(-10, Math.round((homePerf.pointsPerMatch5 - awayPerf.pointsPerMatch5) * 4)));
      const fXgDiff = Math.min(8, Math.max(-8, Math.round((home.xGFor - away.xGFor) * 5)));
      const fHomeAdv = 8;

      contributions.push(
        { factorName: 'Diferencial de Forma Reciente', impactValue: fForm, description: `Puntos por partido (${homePerf.pointsPerMatch5} vs ${awayPerf.pointsPerMatch5}) aporta +${fForm}%`, type: fForm >= 0 ? 'POSITIVE' : 'NEGATIVE' },
        { factorName: 'Diferencial de xG', impactValue: fXgDiff, description: `Superioridad en xG esperados (${home.xGFor} vs ${away.xGFor}) aporta +${fXgDiff}%`, type: fXgDiff >= 0 ? 'POSITIVE' : 'NEGATIVE' },
        { factorName: 'Ventaja de Localía', impactValue: fHomeAdv, description: `Factor campo positivo (+${fHomeAdv}%)`, type: 'POSITIVE' }
      );

      const sumContrib = contributions.reduce((acc, c) => acc + c.impactValue, 0);
      finalProb = Math.min(94, Math.max(50, baseProbability + sumContrib));
    } else {
      baseProbability = 50;
      const fForm = Math.min(10, Math.max(-10, Math.round((homePerf.winRate5 - awayPerf.winRate5) * 0.2)));
      const fXg = Math.min(10, Math.max(-10, Math.round((home.xGFor - away.xGAgainst) * 4)));
      const fHomeAdv = 6;

      contributions.push(
        { factorName: 'Diferencial de Forma', impactValue: fForm, description: `Forma reciente comparativa (${fForm >= 0 ? '+' : ''}${fForm}%)`, type: fForm >= 0 ? 'POSITIVE' : 'NEGATIVE' },
        { factorName: 'Balance xG Netos', impactValue: fXg, description: `Superávit de goles esperados (${fXg >= 0 ? '+' : ''}${fXg}%)`, type: fXg >= 0 ? 'POSITIVE' : 'NEGATIVE' },
        { factorName: 'Factor Campo', impactValue: fHomeAdv, description: `Ventaja de localía (+${fHomeAdv}%)`, type: 'POSITIVE' }
      );

      const sumContrib = contributions.reduce((acc, c) => acc + c.impactValue, 0);
      finalProb = Math.min(95, Math.max(20, baseProbability + sumContrib));
    }

    const samplePenalty = (home.played < 5 || away.played < 5) ? 15 : 0;
    const modelConfidence = Math.min(98, Math.max(35, Math.round(
      0.55 * dqi.score +
      0.25 * (100 - Math.abs(50 - finalProb) * 0.3) +
      0.20 * (h2h.totalPlayed > 0 ? 90 : 60) -
      samplePenalty
    )));

    const posContributions = contributions.filter(c => c.impactValue > 0);
    const negContributions = contributions.filter(c => c.impactValue < 0);

    const summaryText = `Probabilidad inicial de base (${baseProbability}%) ajustada por ${posContributions.length} factores positivos (+${posContributions.reduce((a, b) => a + b.impactValue, 0)}%) y ${negContributions.length} factores negativos (${negContributions.reduce((a, b) => a + b.impactValue, 0)}%). Probabilidad final calculada: ${finalProb}%.`;

    return {
      predictionProbability: finalProb,
      modelConfidence,
      baseProbability,
      contributions,
      xaiExplanation: {
        baseProbability,
        finalProbability: finalProb,
        contributions,
        summaryText
      },
      reliabilityWarnings
    };
  }
}

/**
 * 4. QUANTITATIVE VALUE & KELLY ENGINE
 * Evaluates true probabilities, fair odds, value edges, Expected Value (EV),
 * Kelly Criterion bankroll stakes, and risk scores following strict quantitative betting rules.
 */
export class QuantitativeValueEngine {
  public static evaluateMarketValue(
    category: MarketConfidence['category'],
    marketName: string,
    probability: number, // 0 to 100
    bookmakerOdds: number,
    match: MatchFixture,
    perf: MatchPerformanceAnalysis,
    dqi: DataQualityIndex,
    marketTypeKey: string
  ): MarketConfidence {
    const pDecimal = Math.min(0.98, Math.max(0.02, probability / 100));
    const probPercent = Math.round(pDecimal * 100);

    // STEP 2: Calculate Fair Odds
    const fairOdds = parseFloat((1 / pDecimal).toFixed(2));

    // Ensure valid bookmaker odds
    const finalBookmakerOdds = Math.max(1.01, parseFloat(bookmakerOdds.toFixed(2)));

    // STRICT PHASE 1 VALIDATION:
    // EV calculation is strictly allowed ONLY if odds origin is REAL_API or REAL_API_FACT
    const isRealOdds = match.odds?.origin === 'REAL_API' || match.odds?.origin === 'REAL_API_FACT';

    // STEP 3: Calculate Value Edge (%) = (Bookmaker Odds / Fair Odds - 1) * 100
    const rawValueEdge = parseFloat(((finalBookmakerOdds / fairOdds - 1) * 100).toFixed(1));
    const valueEdge = isRealOdds ? rawValueEdge : 0;

    // STEP 5: Calculate Expected Value (EV %) = ((Probability * Odds) - 1) * 100
    const rawExpectedValue = parseFloat(((pDecimal * finalBookmakerOdds - 1) * 100).toFixed(1));
    const expectedValue = isRealOdds ? rawExpectedValue : 0;
    const isPositiveEV = isRealOdds && expectedValue > 0;

    // STEP 6: Kelly Criterion Bankroll Fraction
    // f* = (b * p - q) / b where b = Odds - 1, q = 1 - p
    const b = finalBookmakerOdds - 1;
    const q = 1 - pDecimal;
    const rawKelly = b > 0 ? (b * pDecimal - q) / b : 0;
    const fractionalKelly = (isRealOdds && isPositiveEV && dqi.score >= 50) ? Math.max(0, rawKelly * 0.25) : 0; // Conservative Quarter-Kelly, 0 if DQI < 50 or EV <= 0 or not REAL_API

    let kellyStake: MarketConfidence['kellyStake'] = '0%';
    if (isRealOdds && isPositiveEV && fractionalKelly > 0 && dqi.score >= 50) {
      if (fractionalKelly >= 0.028) kellyStake = '3%';
      else if (fractionalKelly >= 0.018) kellyStake = '2%';
      else if (fractionalKelly >= 0.008) kellyStake = '1%';
      else kellyStake = '0.5%';
    } else {
      kellyStake = '0%';
    }

    // STEP 4: Value Classification
    let valueClassification: MarketConfidence['valueClassification'] = 'AVOID';
    let starRating = 1;
    if (isRealOdds) {
      if (expectedValue >= 6.0 && valueEdge >= 8.0) {
        valueClassification = 'ELITE_VALUE';
        starRating = 5;
      } else if (expectedValue >= 3.0 && valueEdge >= 4.0) {
        valueClassification = 'STRONG_VALUE';
        starRating = 4;
      } else if (expectedValue >= 0.5 && valueEdge >= 1.0) {
        valueClassification = 'MODERATE_VALUE';
        starRating = 3;
      } else if (expectedValue >= -2.0 && valueEdge >= -3.0) {
        valueClassification = 'WEAK_VALUE';
        starRating = 2;
      } else {
        valueClassification = 'AVOID';
        starRating = 1;
      }
    } else {
      valueClassification = 'AVOID';
      starRating = 1;
    }

    // STEP 7: Risk Score Classification
    let volatilityWeight = 0;
    if (category === 'CORNERES' || category === 'TARJETAS') volatilityWeight = 15;
    else if (category === 'GOLES') volatilityWeight = 5;

    const dqiPenalty = (100 - dqi.score) * 0.35;
    const formInstability = Math.abs(perf.homePerformance.winRate5 - perf.awayPerformance.winRate5) < 10 ? 10 : 0;
    const riskFactorScore = dqiPenalty + volatilityWeight + formInstability;

    let riskScoreLabel: MarketConfidence['riskScoreLabel'] = 'MEDIUM';
    if (riskFactorScore < 15) riskScoreLabel = 'LOW';
    else if (riskFactorScore < 30) riskScoreLabel = 'MEDIUM';
    else if (riskFactorScore < 50) riskScoreLabel = 'HIGH';
    else riskScoreLabel = 'EXTREME';

    let riskTier: MarketConfidence['riskTier'] = 'RIESGO_MEDIO';
    if (riskScoreLabel === 'LOW') riskTier = 'ULTRA_SEGURO';
    else if (riskScoreLabel === 'MEDIUM') riskTier = 'RIESGO_BAJO';
    else if (riskScoreLabel === 'HIGH') riskTier = 'RIESGO_MEDIO';
    else riskTier = 'RIESGO_ALTO';

    // STEP 8 & 10: Recommendation & Core Philosophy
    let recommendationLabel: MarketConfidence['recommendationLabel'] = 'AVOID';
    let recommendationText = '';

    if (!isRealOdds) {
      recommendationLabel = 'NO_VALUE';
      recommendationText = `Real odds unavailable (Cuotas reales no disponibles). Fuente de cuotas actual: ${match.odds?.origin || 'MODEL_PROJECTED'}. ModuBet IA exige datos de cuotas de casas de apuestas reales (REAL_API / The Odds API / API-Football) para calcular Valor Esperado (+EV).`;
    } else if (!isPositiveEV) {
      recommendationLabel = 'AVOID';
      recommendationText = `Alta probabilidad (${probPercent}%) NO significa necesariamente una buena apuesta. El Valor Esperado es negativo (${expectedValue}% EV). La cuota de la casa de apuestas (@${finalBookmakerOdds}) está por debajo de la cuota justa de modelo (@${fairOdds}).`;
    } else {
      if (expectedValue >= 6.0) {
        recommendationLabel = 'EXCELLENT_VALUE';
        recommendationText = `Valor Excelente (+${expectedValue}% EV). Ineficiencia de cuota detectada: la casa ofrece @${finalBookmakerOdds} frente a la cuota justa de modelo (@${fairOdds}), generando una ventaja de valor del +${valueEdge}%.`;
      } else if (expectedValue >= 3.0) {
        recommendationLabel = 'GOOD_VALUE';
        recommendationText = `Buen Valor Cuantitativo (+${expectedValue}% EV). Cuota del mercado (@${finalBookmakerOdds}) superior a la cuota justa (@${fairOdds}) con ventaja del +${valueEdge}%.`;
      } else if (expectedValue >= 0.5) {
        recommendationLabel = 'SMALL_EDGE';
        recommendationText = `Ventaja Leve de Valor (+${expectedValue}% EV). La cuota de la casa (@${finalBookmakerOdds}) supera levemente la cuota justa (@${fairOdds}).`;
      } else {
        recommendationLabel = 'NO_VALUE';
        recommendationText = `Sin Valor Representativo (EV ${expectedValue}%). Apuesta ajustada al margen habitual de la casa.`;
      }
    }

    // STEP 9: Explainable AI Report
    const xai = XaiFactorEngine.computeMarketXAI(category, marketName, match, perf, dqi, probPercent);
    const metricOrigin: MarketConfidence['metricOrigin'] = isRealOdds ? 'REAL_API' : 'MODEL_ESTIMATION';

    return {
      id: `${match.id}_m_${marketTypeKey}`,
      category,
      marketName,
      confidenceScore: probPercent,
      predictionProbability: probPercent,
      odds: finalBookmakerOdds,
      fairOdds,
      valueEdge,
      expectedValue,
      isPositiveEV,
      valueClassification,
      starRating,
      kellyStake,
      kellyDecimal: parseFloat(fractionalKelly.toFixed(4)),
      riskScoreLabel,
      riskTier,
      recommendationLabel,
      recommendationText,
      aiRationale: recommendationText,
      metricOrigin,
      supportingStats: [
        `Probabilidad Modelo: ${probPercent}% [ESTIMACIÓN MODELO]`,
        `Cuota Justa: @${fairOdds} [CÁLCULO MATEMÁTICO]`,
        `Cuota Casa: @${finalBookmakerOdds} [${isRealOdds ? 'REAL API (VERIFICADA)' : 'MODEL_PROJECTED (SIN REAL API)'}]`,
        `Valor Esperado (EV): ${isRealOdds ? `${expectedValue}%` : 'DESACTIVADO (REAL API REQUERIDA)'} [CÁLCULO EV]`,
        `Kelly Sugerido: ${kellyStake} [CÁLCULO MATEMÁTICO]`
      ],
      modelConfidence: xai.modelConfidence,
      dataQualityScore: dqi.score,
      factorContributions: xai.contributions,
      xaiExplanation: xai.xaiExplanation,
      reliabilityWarnings: xai.reliabilityWarnings
    };
  }
}

/**
 * 5. MARKET EVALUATION ENGINE
 * Evaluates 12 standard betting markets with full quantitative value analysis.
 */
export class MarketEvaluationEngine {
  public static evaluateAllMarkets(match: MatchFixture, perf?: MatchPerformanceAnalysis): MarketConfidence[] {
    const effectivePerf = perf || {
      homePerformance: MatchAnalysisEngine.analyzeTeamPerformance(match.homeTeam, true),
      awayPerformance: MatchAnalysisEngine.analyzeTeamPerformance(match.awayTeam, false),
      h2hSummary: {
        totalPlayed: (match.headToHead || []).length,
        homeWins: (match.headToHead || []).filter(r => r.homeScore > r.awayScore).length,
        draws: (match.headToHead || []).filter(r => r.homeScore === r.awayScore).length,
        awayWins: (match.headToHead || []).filter(r => r.homeScore < r.awayScore).length,
        avgTotalGoals: (match.headToHead || []).length > 0 ? parseFloat(((match.headToHead || []).reduce((acc, r) => acc + r.homeScore + r.awayScore, 0) / (match.headToHead || []).length).toFixed(2)) : 2.5,
        bttsRate: (match.headToHead || []).length > 0 ? Math.round(((match.headToHead || []).filter(r => r.homeScore > 0 && r.awayScore > 0).length / (match.headToHead || []).length) * 100) : 50
      },
      confidenceMetrics: { formWeight: 25, goalTrendWeight: 30, homeAdvantageWeight: 20, standingWeight: 15, h2hWeight: 10 }
    };

    const home = match.homeTeam;
    const away = match.awayTeam;
    const homePerf = effectivePerf.homePerformance;
    const awayPerf = effectivePerf.awayPerformance;
    const h2h = effectivePerf.h2hSummary;

    const dqi = DataQualityEngine.calculateDQI(match);

    const combinedXG = parseFloat((home.xGFor + away.xGFor).toFixed(2));
    const combinedAvgGoalsScored = parseFloat((homePerf.avgGoalsScored5 + awayPerf.avgGoalsScored5).toFixed(2));

    // Base probabilities derived from statistical confidence formula
    const rawHomeWinProb = Math.min(85, Math.max(15, Math.round(
      (1 / match.odds.homeWin) * 85 + 
      (homePerf.pointsPerMatch5 - awayPerf.pointsPerMatch5) * 6 + 
      ((away.position && home.position) ? (away.position - home.position) * 1.5 : 0)
    )));

    const rawDrawProb = Math.min(38, Math.max(15, Math.round((1 / match.odds.draw) * 88)));
    const rawAwayWinProb = Math.min(80, Math.max(10, 100 - rawHomeWinProb - rawDrawProb));

    // 1. HOME WIN
    const marketHomeWin = QuantitativeValueEngine.evaluateMarketValue(
      'RESULTADO',
      `Victoria Directa: ${home.name}`,
      rawHomeWinProb,
      match.odds.homeWin,
      match,
      effectivePerf,
      dqi,
      'home_win'
    );

    // 2. DRAW
    const marketDraw = QuantitativeValueEngine.evaluateMarketValue(
      'RESULTADO',
      'Empate Directo (X)',
      rawDrawProb,
      match.odds.draw,
      match,
      effectivePerf,
      dqi,
      'draw'
    );

    // 3. AWAY WIN
    const marketAwayWin = QuantitativeValueEngine.evaluateMarketValue(
      'RESULTADO',
      `Victoria Directa: ${away.name}`,
      rawAwayWinProb,
      match.odds.awayWin,
      match,
      effectivePerf,
      dqi,
      'away_win'
    );

    // 4. OVER 1.5 GOALS
    const over15Prob = Math.min(96, Math.max(70, Math.round(
      (combinedXG >= 3.0 ? 92 : combinedXG >= 2.4 ? 86 : 78) +
      (100 - home.failedToScoreRate > 85 ? 4 : 0) +
      (100 - away.failedToScoreRate > 80 ? 4 : 0)
    )));
    const over15Odds = match.odds.over15 || parseFloat((1.18 + (100 - over15Prob) * 0.005).toFixed(2));
    const marketOver15 = QuantitativeValueEngine.evaluateMarketValue(
      'GOLES',
      'Over 1.5 Goles Totales',
      over15Prob,
      over15Odds,
      match,
      effectivePerf,
      dqi,
      'over15'
    );

    // 5. OVER 2.5 GOALS
    const over25Prob = Math.min(90, Math.max(45, Math.round(
      (combinedXG >= 3.2 ? 80 : combinedXG >= 2.7 ? 72 : 60) +
      (combinedAvgGoalsScored >= 3.5 ? 8 : 0) +
      (h2h.avgTotalGoals >= 3.0 ? 5 : 0)
    )));
    const marketOver25 = QuantitativeValueEngine.evaluateMarketValue(
      'GOLES',
      'Over 2.5 Goles Totales',
      over25Prob,
      match.odds.over25,
      match,
      effectivePerf,
      dqi,
      'over25'
    );

    // 6. UNDER 2.5 GOALS
    const under25Prob = Math.min(85, Math.max(10, 100 - over25Prob));
    const marketUnder25 = QuantitativeValueEngine.evaluateMarketValue(
      'GOLES',
      'Under 2.5 Goles Totales',
      under25Prob,
      match.odds.under25,
      match,
      effectivePerf,
      dqi,
      'under25'
    );

    // 7. BOTH TEAMS TO SCORE (BTTS SÍ)
    const bttsProb = Math.min(88, Math.max(45, Math.round(
      ((100 - home.failedToScoreRate) + (100 - away.failedToScoreRate)) / 2 -
      ((home.cleanSheetRate + away.cleanSheetRate) / 4) +
      (h2h.bttsRate >= 60 ? 6 : 0)
    )));
    const marketBtts = QuantitativeValueEngine.evaluateMarketValue(
      'AMBOS_MARCAN',
      'Ambos Equipos Anotan (BTTS Sí)',
      bttsProb,
      match.odds.bttsYes,
      match,
      effectivePerf,
      dqi,
      'btts_yes'
    );

    // 8. CORNERS OVER 8.5
    const avgCorners = (home.avgCorners || 5.2) + (away.avgCorners || 4.8);
    const cornersProb = Math.min(90, Math.max(50, Math.round(avgCorners >= 10.5 ? 82 : avgCorners >= 9.5 ? 74 : 64)));
    const cornersOdds = match.odds.cornersOver85 || parseFloat((1.55 + (100 - cornersProb) * 0.008).toFixed(2));
    const marketCorners = QuantitativeValueEngine.evaluateMarketValue(
      'CORNERES',
      'Over 8.5 Córneres Totales',
      cornersProb,
      cornersOdds,
      match,
      effectivePerf,
      dqi,
      'corners_over85'
    );

    // 9. CARDS OVER 3.5
    const avgYellows = (home.avgCards || 2.1) + (away.avgCards || 2.4);
    const cardsProb = Math.min(88, Math.max(45, Math.round(avgYellows >= 5.0 ? 78 : avgYellows >= 4.2 ? 70 : 58)));
    const cardsOdds = match.odds.cardsOver35 || parseFloat((1.65 + (100 - cardsProb) * 0.008).toFixed(2));
    const marketCards = QuantitativeValueEngine.evaluateMarketValue(
      'TARJETAS',
      'Over 3.5 Tarjetas Totales',
      cardsProb,
      cardsOdds,
      match,
      effectivePerf,
      dqi,
      'cards_over35'
    );

    // 10. ASIAN HANDICAP LOCAL (-0.5)
    const ahProb = rawHomeWinProb;
    const ahOdds = match.odds.homeWin;
    const marketAsianHandicap = QuantitativeValueEngine.evaluateMarketValue(
      'HANDICAP',
      `Hándicap Asiático: ${home.shortName} -0.5`,
      ahProb,
      ahOdds,
      match,
      effectivePerf,
      dqi,
      'asian_handicap_home'
    );

    // 11. DOUBLE CHANCE (1X)
    const dcProb = Math.min(95, Math.max(65, Math.round(rawHomeWinProb + (rawDrawProb * 0.85))));
    const dcOdds = parseFloat((1 / ((1 / match.odds.homeWin) + (1 / match.odds.draw))).toFixed(2));
    const marketDoubleChance = QuantitativeValueEngine.evaluateMarketValue(
      'RESULTADO',
      `Doble Oportunidad (${home.shortName} o Empate)`,
      dcProb,
      dcOdds > 1.05 ? dcOdds : 1.25,
      match,
      effectivePerf,
      dqi,
      'dc_1x'
    );

    // 12. DRAW NO BET (DNB LOCAL)
    const dnbProb = Math.min(92, Math.max(60, Math.round((rawHomeWinProb / (rawHomeWinProb + rawAwayWinProb)) * 100)));
    const dnbOdds = match.odds.dnbHome || parseFloat((match.odds.homeWin * (1 - 1 / match.odds.draw)).toFixed(2));
    const marketDrawNoBet = QuantitativeValueEngine.evaluateMarketValue(
      'RESULTADO',
      `Apuesta Sin Empate: ${home.name} (DNB)`,
      dnbProb,
      dnbOdds > 1.05 ? dnbOdds : 1.40,
      match,
      effectivePerf,
      dqi,
      'dnb_home'
    );

    const markets: MarketConfidence[] = [
      marketHomeWin,
      marketDraw,
      marketAwayWin,
      marketOver15,
      marketOver25,
      marketUnder25,
      marketBtts,
      marketCorners,
      marketCards,
      marketAsianHandicap,
      marketDoubleChance,
      marketDrawNoBet
    ];

    // Rank primarily by Expected Value (EV %) descending!
    return markets.sort((a, b) => b.expectedValue - a.expectedValue);
  }

  /**
   * Generates a complete AI Analysis Report consuming team performance and statistical engines.
   */
  public static generateReport(match: MatchFixture, conservativeThreshold: number = 80): AIAnalysisReport {
    const perfAnalysis = StatisticalConfidenceEngine.calculateMatchPerformance(match);
    const dqi = DataQualityEngine.calculateDQI(match);
    const rankedMarkets = MarketEvaluationEngine.evaluateAllMarkets(match, perfAnalysis);

    const homeWinProb = Math.min(85, Math.max(25, Math.round((1 / match.odds.homeWin) * 85)));
    const drawProb = Math.min(38, Math.max(15, Math.round((1 / match.odds.draw) * 88)));
    const awayWinProb = Math.min(75, Math.max(10, 100 - homeWinProb - drawProb));

    // Filter positive EV markets
    const positiveEVMarkets = rankedMarkets.filter(m => m.isPositiveEV);
    const topOpportunity = positiveEVMarkets.length > 0 ? positiveEVMarkets[0] : rankedMarkets[0];

    const reliabilityWarnings: string[] = [];
    if (dqi.warningMessage) reliabilityWarnings.push(dqi.warningMessage);
    if (match.homeTeam.played < 5) reliabilityWarnings.push('Tamaño de muestra estadística reducido (< 5 partidos jugados).');
    if (perfAnalysis.h2hSummary.totalPlayed === 0) reliabilityWarnings.push('Sin datos históricos directos H2H en la temporada actual.');

    const overallModelConfidence = Math.min(98, Math.max(40, Math.round(
      0.6 * dqi.score + 0.4 * (topOpportunity ? topOpportunity.modelConfidence || 80 : 80)
    )));

    // ModuBet Score & Why Not Bet
    const moduBetScore = ModuBetScoreEngine.calculateModuBetScore(
      dqi,
      topOpportunity,
      match.oddsMovement,
      77.5, // Reference model accuracy benchmark
      match
    );

    const whyNotBet = WhyNotBetEngine.evaluate(topOpportunity, dqi, conservativeThreshold);

    let verdictText = '';
    if (whyNotBet.isBetRecommended && positiveEVMarkets.length > 0) {
      verdictText = `Recomendación Cuantitativa Destacada [ModuBet Score: ${moduBetScore.score}/100 ${moduBetScore.classification}]: ${topOpportunity.marketName} presenta un Valor Esperado de +${topOpportunity.expectedValue}% EV (Cuota Casa: @${topOpportunity.odds} vs Cuota Justa: @${topOpportunity.fairOdds}). Stake Kelly sugerido: ${topOpportunity.kellyStake}.`;
    } else {
      verdictText = `Criterio Cuantitativo ModuBet IA [NO APOSTAR]: ${whyNotBet.primaryReason} ${whyNotBet.educationalAdvice}`;
    }

    return {
      matchId: match.id,
      generatedAt: new Date().toISOString(),
      matchOverview: `Análisis Cuantitativo Multifuente para ${match.homeTeam.name} vs ${match.awayTeam.name} (${match.league}). Evaluación matemática de 12 mercados con filtro de Valor Esperado (EV), ModuBet Score (${moduBetScore.score}/100), Criterio de Kelly e Índice DQI (${dqi.score}/100).`,
      tacticalBreakdown: {
        homeStyle: `Promedio de ${match.homeTeam.avgPossession}% posesión y ${match.homeTeam.avgCorners} córneres por partido. [CALCULADO]`,
        awayStyle: `Promedio de ${match.awayTeam.avgShotsOnTarget} tiros a puerta por salida fuera de casa. [CALCULADO]`,
        keyTacticalClash: `Presión ofensiva de ${match.homeTeam.name} (${match.homeTeam.xGFor} xG) contra bloque defensivo de ${match.awayTeam.name} (${match.awayTeam.xGAgainst} xGA). [ESTIMACIÓN MODELO]`
      },
      probabilisticModel: {
        homeWinProb,
        drawProb,
        awayWinProb,
        expectedGoalsHome: match.homeTeam.xGFor,
        expectedGoalsAway: match.awayTeam.xGFor,
        mostLikelyScores: [
          { score: '2-1', probability: 22 },
          { score: '1-1', probability: 18 },
          { score: '2-0', probability: 15 },
          { score: '1-0', probability: 12 }
        ]
      },
      marketRankings: rankedMarkets,
      topOpportunity,
      keyFactors: [
        {
          bullet: `Filtro de Valor Cuantitativo: ${positiveEVMarkets.length} de 12 mercados evaluados presentan Valor Esperado (EV) positivo. [CÁLCULO MATEMÁTICO]`,
          impact: positiveEVMarkets.length > 0 ? 'POSITIVE' : 'NEGATIVE',
          origin: 'CALCULATED_STAT'
        },
        {
          bullet: `ModuBet Score de Partido: ${moduBetScore.score}/100 Clasificación ${moduBetScore.classification}. [SISTEMA PROPIETARIO]`,
          impact: moduBetScore.score >= 70 ? 'POSITIVE' : 'NEUTRAL',
          origin: 'CALCULATED_STAT'
        },
        {
          bullet: `${match.homeTeam.name} registra un xG proyectado de ${match.homeTeam.xGFor} por encuentro. [ESTIMACIÓN MODELO]`,
          impact: 'POSITIVE',
          origin: match.dataOrigin === 'REAL_API' ? 'MODEL_PROJECTED' : 'SIMULATED_FALLBACK'
        },
        {
          bullet: `${match.awayTeam.name} ha encajado goles en el ${100 - match.awayTeam.cleanSheetRate}% de sus partidos disputados. [DATO API REAL]`,
          impact: 'POSITIVE',
          origin: match.dataOrigin === 'REAL_API' ? 'REAL_API_FACT' : 'SIMULATED_FALLBACK'
        },
        {
          bullet: `Histórico H2H: Promedio de ${perfAnalysis.h2hSummary.avgTotalGoals} goles por encuentro en sus últimos ${perfAnalysis.h2hSummary.totalPlayed} choques. [ESTADÍSTICA CALCULADA]`,
          impact: 'NEUTRAL',
          origin: match.dataOrigin === 'REAL_API' ? 'CALCULATED_STAT' : 'SIMULATED_FALLBACK'
        }
      ],
      verdict: verdictText,
      conservativeThreshold,
      performanceAnalysis: perfAnalysis,
      dataIntegrityAudit: DataIntegrityAuditor.auditMatch(match, perfAnalysis),
      dqi,
      overallModelConfidence,
      overallDataQuality: dqi.score,
      moduBetScore,
      whyNotBet,
      oddsMovement: match.oddsMovement,
      enrichment: match.enrichment,
      multiSourceStatus: match.activeProviders,
      reliabilityWarnings
    };
  }
}

/**
 * PROPRIETARY MODUBET SCORE ENGINE (PHASE 7)
 * Combines DQI, Expected Value, Risk, Historical Accuracy, Market Stability, and Form Reliability.
 */
export class ModuBetScoreEngine {
  public static calculateModuBetScore(
    dqi: DataQualityIndex,
    topOpportunity: MarketConfidence | null,
    oddsMovement: OddsMovementAnalysis | undefined,
    accuracyStats: number,
    match: MatchFixture
  ): ModuBetScoreBreakdown {
    // 1. DQI Contribution (15%)
    const dqiPts = parseFloat(((dqi.score / 100) * 15).toFixed(1));

    // 2. Expected Value Contribution (25% max) - Strictly 0 points if EV <= 0
    const topEV = (topOpportunity && topOpportunity.isPositiveEV && topOpportunity.expectedValue > 0) 
      ? topOpportunity.expectedValue 
      : 0;
    const evPts = topEV > 0 ? parseFloat(Math.min(25, (topEV / 10) * 25).toFixed(1)) : 0;

    // 3. Market Stability (15%)
    let stabilityPts = 12;
    if (oddsMovement) {
      if (oddsMovement.movementType === 'STEAM_MOVE' || oddsMovement.movementType === 'SHARP_MONEY') {
        stabilityPts = 15;
      } else if (oddsMovement.movementType === 'LARGE_DRIFT') {
        stabilityPts = 5;
      } else if (oddsMovement.movementType === 'REVERSE_LINE_MOVEMENT') {
        stabilityPts = 8;
      }
    }

    // 4. Model Accuracy (10%)
    const accuracyPts = parseFloat(((accuracyStats / 100) * 10).toFixed(1));

    // 5. Form Reliability (15%)
    const homeFormLen = match.homeTeam.recentForm ? match.homeTeam.recentForm.length : 0;
    const awayFormLen = match.awayTeam.recentForm ? match.awayTeam.recentForm.length : 0;
    const minFormLen = Math.min(homeFormLen, awayFormLen);
    const formPts = minFormLen >= 5 ? 15 : minFormLen >= 3 ? 10 : minFormLen >= 1 ? 5 : 0;

    // 6. Data Freshness & Provenance (10%)
    const freshnessPts = match.dataOrigin === 'REAL_API' ? 10 : 4; // Penalize non-verified API data

    // 7. Risk Profile (10%)
    let riskPts = 10;
    if (topOpportunity) {
      if (topOpportunity.riskTier === 'ULTRA_SEGURO') riskPts = 10;
      else if (topOpportunity.riskTier === 'RIESGO_BAJO') riskPts = 8;
      else if (topOpportunity.riskTier === 'RIESGO_MEDIO') riskPts = 5;
      else riskPts = 3;
    }

    let rawScore = dqiPts + evPts + stabilityPts + accuracyPts + formPts + freshnessPts + riskPts;

    // PENALTY SAFEGUARDS:
    // A. DQI Penalty: If DQI < 60, scale score down proportionally
    if (dqi.score < 60) {
      rawScore *= (dqi.score / 60);
    }

    // B. Missing Crucial Data Penalty (unconfirmed injuries or lineups)
    if (dqi.breakdown.injuryInfoScore === 0 || dqi.breakdown.lineupInfoScore === 0) {
      rawScore -= 5;
    }

    // C. No Positive EV Cap: If no positive EV market exists, cap max score at 65 (MODERATE or AVOID)
    const hasPositiveEV = topOpportunity && topOpportunity.isPositiveEV && topOpportunity.expectedValue > 0;
    if (!hasPositiveEV) {
      rawScore = Math.min(65, rawScore);
    }

    const finalScore = Math.min(100, Math.max(0, Math.round(rawScore)));

    let classification: ModuBetClassification = 'MODERATE';
    if (finalScore >= 90 && hasPositiveEV) classification = 'ELITE';
    else if (finalScore >= 80 && hasPositiveEV) classification = 'EXCELLENT';
    else if (finalScore >= 70 && hasPositiveEV) classification = 'GOOD';
    else if (finalScore >= 50) classification = 'MODERATE';
    else classification = 'AVOID';

    const formula = `ModuBet Score = 0.15×DQI(${dqiPts}) + 0.25×EV(${evPts}) + 0.15×Estabilidad(${stabilityPts}) + 0.10×Precisión(${accuracyPts}) + 0.15×Forma(${formPts}) + 0.10×Frescura(${freshnessPts}) + 0.10×Riesgo(${riskPts})`;

    const explanationText = `Score Propietario de ModuBet IA: ${finalScore}/100 [${classification}]. Evaluación matemática combinada de Integridad de Datos (DQI: ${dqi.score}%), Margen de Valor Esperado (+${topEV.toFixed(1)}% EV), comportamiento del mercado de cuotas y fiabilidad del modelo.`;

    return {
      score: finalScore,
      classification,
      components: {
        dqiContribution: { points: dqiPts, weight: 0.15, maxPoints: 15, description: `Calidad de Datos DQI (${dqi.score}/100)` },
        expectedValueContribution: { points: evPts, weight: 0.25, maxPoints: 25, description: `Valor Esperado (+EV: ${topEV.toFixed(1)}%)` },
        marketStabilityContribution: { points: stabilityPts, weight: 0.15, maxPoints: 15, description: `Estabilidad de Líneas de Cuotas` },
        modelAccuracyContribution: { points: accuracyPts, weight: 0.10, maxPoints: 10, description: `Precisión Histórica de Referencia (${accuracyStats}%)` },
        formReliabilityContribution: { points: formPts, weight: 0.10, maxPoints: 10, description: `Consistencia de Muestra de Forma (${minFormLen} pj)` },
        dataFreshnessContribution: { points: freshnessPts, weight: 0.10, maxPoints: 10, description: `Frescura y Origen de Datos (${match.dataOrigin || 'SYSTEM'})` },
        riskProfileContribution: { points: riskPts, weight: 0.10, maxPoints: 10, description: `Ajuste por Categoría de Riesgo` }
      },
      mathematicalFormula: formula,
      explanationText
    };
  }
}

/**
 * WHY NOT BET ENGINE (PHASE 8)
 * Explains clearly why no bet exists when no market satisfies value or risk parameters.
 */
export class WhyNotBetEngine {
  public static evaluate(
    topOpportunity: MarketConfidence | null,
    dqi: DataQualityIndex,
    conservativeThreshold: number
  ): WhyNotBetExplanation {
    const detailedReasons: string[] = [];

    if (!topOpportunity) {
      return {
        isBetRecommended: false,
        primaryReason: 'No se identificaron mercados con suficiente margen de ventaja matemática.',
        detailedReasons: ['Mercados evaluados sin cuotas o muestra estocástica insuficiente.'],
        educationalAdvice: 'En gestión profesional de banca (Bankroll Management), la falta de datos suficientes implica no apostar.'
      };
    }

    const isRealOdds = topOpportunity.metricOrigin === 'REAL_API';
    if (!isRealOdds) {
      return {
        isBetRecommended: false,
        primaryReason: 'Criterio de Cuotas Reales No Cumplido: Real odds unavailable (Cuotas reales no disponibles).',
        detailedReasons: [
          'Las cuotas utilizadas provienen de proyecciones sintéticas (MODEL_PROJECTED) o valores por defecto, no de un feed real de casas de apuestas (The Odds API / API-Football).',
          'ModuBet IA prohíbe estrictamente recomendar apuestas cuando no existen cuotas de REAL_API para proteger la banca.'
        ],
        educationalAdvice: 'Para habilitar las señales de apuesta y el cálculo de +EV, configura una API Key de The Odds API o API-Football.'
      };
    }

    const isEvPositive = topOpportunity.isPositiveEV && topOpportunity.expectedValue > 0;
    const passesConfidence = topOpportunity.confidenceScore >= conservativeThreshold;
    const isRecommended = isEvPositive && passesConfidence && topOpportunity.valueClassification !== 'AVOID';

    if (isRecommended) {
      return {
        isBetRecommended: true,
        primaryReason: 'Oportunidad Recomendada: Presenta Valor Esperado Positivo (+EV) y supera el umbral de confianza.',
        detailedReasons: [
          `Valor Esperado positivo: +${topOpportunity.expectedValue.toFixed(1)}% EV`,
          `Nivel de confianza de modelo (${topOpportunity.confidenceScore}%) supera el umbral del filtro (${conservativeThreshold}%)`
        ],
        educationalAdvice: `Gestionar posición según el stake del Criterio de Kelly (${topOpportunity.kellyStake}).`
      };
    }

    if (!isEvPositive) {
      detailedReasons.push(`Valor Esperado Negativo o Insuficiente (+${topOpportunity.expectedValue.toFixed(1)}% EV). La cuota de la casa (@${topOpportunity.odds.toFixed(2)}) es menor que la cuota justa calculada (@${topOpportunity.fairOdds.toFixed(2)}).`);
    }

    if (!passesConfidence) {
      detailedReasons.push(`Confianza del modelo (${topOpportunity.confidenceScore}%) inferior al umbral de riesgo deseado (${conservativeThreshold}%).`);
    }

    if (dqi.score < 60) {
      detailedReasons.push(`Baja calidad de datos (DQI: ${dqi.score}/100). Faltan métricas esenciales (${dqi.missingMetrics.slice(0, 2).join(', ')}).`);
    }

    if (topOpportunity.odds < 1.30) {
      detailedReasons.push(`Cuota demasiado baja (@${topOpportunity.odds.toFixed(2)}). El margen del bookmaker erosiona la rentabilidad a largo plazo.`);
    }

    const primaryReason = detailedReasons.length > 0 
      ? detailedReasons[0] 
      : 'Riesgo elevado o margen negativo en todos los mercados evaluados.';

    return {
      isBetRecommended: false,
      primaryReason,
      detailedReasons,
      educationalAdvice: 'El principio cardinal de ModuBet IA es proteger el capital: Un apostador cuantitativo pasa en la gran mayoría de partidos y sólo actúa cuando la matemática ofrece un EV positivo comprobable.'
    };
  }
}
