import { 
  LearningSample, 
  LeagueCalibrationProfile, 
  MarketCalibrationProfile, 
  CalibrationBucketStat, 
  DriftDetectionResult, 
  ExplainableAdjustmentLog, 
  DimensionBreakdownItem, 
  AdaptiveModelCalibrationReport 
} from '../types/index.js';

export class AdaptiveWeightEngine {
  private static learningSamples: LearningSample[] = [];
  private static leagueProfiles: Map<string, LeagueCalibrationProfile> = new Map();
  private static marketProfiles: Map<string, MarketCalibrationProfile> = new Map();
  private static adjustmentLogs: ExplainableAdjustmentLog[] = [];
  private static lastCalibrationReport: AdaptiveModelCalibrationReport | null = null;

  // SAFETY CONSTANTS
  private static readonly MAX_ADJUSTMENT_PER_CYCLE = 0.05; // Max +- 5% change per cycle
  private static readonly MIN_MULTIPLIER_BOUND = 0.70;
  private static readonly MAX_MULTIPLIER_BOUND = 1.30;
  private static readonly MIN_SAMPLE_SIZE_FOR_CALIBRATION = 5;

  static {
    this.initializeDefaultDataset();
  }

  /**
   * Initializes a rich seed dataset of historical finished predictions to simulate realistic past performance.
   */
  private static initializeDefaultDataset(): void {
    const leagues = [
      'Premier League', 'La Liga', 'Serie A', 'Bundesliga', 'Ligue 1', 
      'UEFA Champions League', 'Brasileirão', 'Danish Superliga', 
      'Allsvenskan', 'Norwegian Eliteserien', 'J-League', 'MLS'
    ];

    const markets = [
      'RESULT_1X2', 'GOALS_OVER_UNDER', 'BTTS', 'CORNERS', 'CARDS', 
      'ASIAN_HANDICAP', 'DRAW_NO_BET', 'DOUBLE_CHANCE'
    ];

    const teamsMap: Record<string, { home: string[]; away: string[] }> = {
      'Premier League': { home: ['Arsenal', 'Man City', 'Liverpool', 'Aston Villa'], away: ['Chelsea', 'Spurs', 'Newcastle', 'West Ham'] },
      'La Liga': { home: ['Real Madrid', 'Barcelona', 'Atletico Madrid'], away: ['Sevilla', 'Real Sociedad', 'Villarreal'] },
      'Serie A': { home: ['Inter', 'AC Milan', 'Juventus'], away: ['Napoli', 'Atalanta', 'Lazio'] },
      'Bundesliga': { home: ['Bayern Munich', 'Bayer Leverkusen'], away: ['Dortmund', 'RB Leipzig'] },
      'Brasileirão': { home: ['Flamengo', 'Palmeiras', 'Botafogo'], away: ['São Paulo', 'Fluminense', 'Gremio'] },
      'UEFA Champions League': { home: ['Real Madrid', 'Man City', 'PSG'], away: ['Bayern Munich', 'Inter', 'Arsenal'] }
    };

    const weekdays = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    const stages: ('EARLY' | 'MID' | 'LATE')[] = ['EARLY', 'MID', 'LATE'];

    let sampleCounter = 1;
    const now = new Date();

    // Generate 120 realistic samples
    for (let i = 0; i < 120; i++) {
      const league = leagues[i % leagues.length];
      const market = markets[i % markets.length];
      const teams = teamsMap[league] || { home: ['Equipo Local ' + (i%5)], away: ['Equipo Visitante ' + (i%5)] };
      const homeTeam = teams.home[i % teams.home.length];
      const awayTeam = teams.away[i % teams.away.length];

      // Base realistic expected probability & actual hit
      // Inject realistic historical underperformance bias in Brasileirão Over 2.5 / GOALS_OVER_UNDER
      let baseExpected = 65 + (i % 25);
      let isWin = false;

      if (league === 'Brasileirão' && market === 'GOALS_OVER_UNDER') {
        // Underperforming trend intentionally injected for learning test
        isWin = (i % 10) < 5; // 50% actual hit vs ~70% expected
      } else if (league === 'Premier League') {
        isWin = (i % 10) < 8; // 80% hit
      } else {
        isWin = (i % 10) < 7; // 70% hit
      }

      const odds = Math.round((1.45 + (i % 12) * 0.12) * 100) / 100;
      const modelProb = Math.min(92, Math.max(52, baseExpected));
      const bookmakerProb = Math.round((100 / odds) * 10) / 10;
      const confidence = Math.min(95, Math.max(55, modelProb + 2));
      const dqi = 75 + (i % 20);
      const eliteScore = Math.min(98, Math.max(50, Math.round((confidence * 0.6 + dqi * 0.4))));
      const ev = Math.round((modelProb * odds - 100) * 10) / 10;
      const kelly = Math.max(0.5, Math.round((ev / (odds - 1)) * 10) / 10);

      const daysAgo = 120 - i;
      const sampleDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      const sample: LearningSample = {
        id: `sample_${sampleCounter++}`,
        matchId: `hist_match_${i + 1}`,
        homeTeam,
        awayTeam,
        league,
        market,
        eliteScore,
        confidence,
        dqi,
        expectedValue: ev,
        kelly,
        odds,
        modelProbability: modelProb,
        bookmakerProbability: bookmakerProb,
        finalResult: isWin ? 'WIN' : 'LOSS',
        predictionCorrect: isWin,
        roi: isWin ? Math.round((odds - 1) * 1000) / 10 : -100.0,
        profitLoss: isWin ? Math.round((odds - 1) * 100) / 100 : -1.0,
        date: sampleDate,
        weekday: weekdays[i % 7],
        seasonStage: stages[i % 3]
      };

      this.learningSamples.push(sample);
    }

    // Initialize calibration profiles
    this.runSelfCalibrationCycle();
  }

  /**
   * Records a new completed prediction sample into the learning database.
   */
  public static addLearningSample(sample: LearningSample): void {
    this.learningSamples.push(sample);
  }

  public static getLearningSamples(): LearningSample[] {
    return this.learningSamples;
  }

  /**
   * Main execution method for Automatic Weight Optimization & Self-Calibration.
   * Safety limits are enforced strictly: max adjustment +-5% per cycle.
   */
  public static runSelfCalibrationCycle(): AdaptiveModelCalibrationReport {
    const totalSamples = this.learningSamples.length;
    const wins = this.learningSamples.filter(s => s.predictionCorrect).length;
    const overallHitRate = totalSamples > 0 ? Math.round((wins / totalSamples) * 1000) / 10 : 0;
    const totalProfit = this.learningSamples.reduce((acc, s) => acc + s.profitLoss, 0);
    const overallRoi = totalSamples > 0 ? Math.round((totalProfit / totalSamples) * 1000) / 10 : 0;

    const timestamp = new Date().toISOString();
    const cycleLogs: ExplainableAdjustmentLog[] = [];

    // 1. LEAGUE CALIBRATION PROFILES
    const leagueMap = new Map<string, LearningSample[]>();
    for (const sample of this.learningSamples) {
      if (!leagueMap.has(sample.league)) leagueMap.set(sample.league, []);
      leagueMap.get(sample.league)!.push(sample);
    }

    const newLeagueProfiles: LeagueCalibrationProfile[] = [];

    leagueMap.forEach((samples, leagueName) => {
      const leagueTotal = samples.length;
      const leagueWins = samples.filter(s => s.predictionCorrect).length;
      const hitRate = Math.round((leagueWins / leagueTotal) * 1000) / 10;
      const avgExpected = Math.round((samples.reduce((acc, s) => acc + s.modelProbability, 0) / leagueTotal) * 10) / 10;
      const leagueProfit = samples.reduce((acc, s) => acc + s.profitLoss, 0);
      const roi = Math.round((leagueProfit / leagueTotal) * 1000) / 10;

      const existingProfile = this.leagueProfiles.get(leagueName);
      let currentMult = existingProfile ? existingProfile.confidenceMultiplier : 1.0;

      // Calculate desired adjustment based on hitRate vs expected
      // Difference e.g. 60% hit rate vs 70% expected -> bias = -10%
      const rawBiasPercent = (hitRate - avgExpected) / 100; // e.g. -0.10
      
      // Safety Clamp: Max adjustment per cycle is +-5% (0.05)
      let desiredChange = Math.min(this.MAX_ADJUSTMENT_PER_CYCLE, Math.max(-this.MAX_ADJUSTMENT_PER_CYCLE, rawBiasPercent * 0.5));

      if (leagueTotal < this.MIN_SAMPLE_SIZE_FOR_CALIBRATION) {
        desiredChange = 0; // Insufficient data to adjust safely
      }

      const newMult = Math.min(
        this.MAX_MULTIPLIER_BOUND, 
        Math.max(this.MIN_MULTIPLIER_BOUND, Math.round((currentMult + desiredChange) * 1000) / 1000)
      );

      const delta = Math.round((newMult - currentMult) * 1000) / 10; // e.g. -4.0%

      let status: 'CALIBRATED' | 'DRIFT_DETECTED' | 'INSUFFICIENT_DATA' = 'CALIBRATED';
      if (leagueTotal < this.MIN_SAMPLE_SIZE_FOR_CALIBRATION) {
        status = 'INSUFFICIENT_DATA';
      } else if (Math.abs(hitRate - avgExpected) > 12) {
        status = 'DRIFT_DETECTED';
      }

      const profile: LeagueCalibrationProfile = {
        league: leagueName,
        totalSamples: leagueTotal,
        wins: leagueWins,
        losses: leagueTotal - leagueWins,
        hitRate,
        expectedHitRate: avgExpected,
        roi,
        confidenceMultiplier: newMult,
        evMultiplier: Math.round((1 + (newMult - 1) * 0.5) * 100) / 100,
        dqiSensitivityWeight: Math.round((1 + Math.abs(rawBiasPercent) * 0.3) * 100) / 100,
        lastRecalibratedAt: timestamp,
        calibrationStatus: status
      };

      this.leagueProfiles.set(leagueName, profile);
      newLeagueProfiles.push(profile);

      if (Math.abs(delta) >= 0.5) {
        cycleLogs.push({
          id: `log_league_${leagueName}_${Date.now()}`,
          timestamp,
          targetType: 'LEAGUE',
          targetName: leagueName,
          previousMultiplier: currentMult,
          newMultiplier: newMult,
          deltaPercent: delta,
          historicalHitRate: hitRate,
          expectedHitRate: avgExpected,
          sampleSize: leagueTotal,
          reason: `Ajuste progresivo seguro (${delta > 0 ? '+' : ''}${delta}%): ${leagueName} presenta acierto histórico del ${hitRate}% vs esperado del ${avgExpected}%. Muestras: ${leagueTotal}.`
        });
      }
    });

    // 2. MARKET CALIBRATION PROFILES
    const marketMap = new Map<string, LearningSample[]>();
    for (const sample of this.learningSamples) {
      if (!marketMap.has(sample.market)) marketMap.set(sample.market, []);
      marketMap.get(sample.market)!.push(sample);
    }

    const newMarketProfiles: MarketCalibrationProfile[] = [];

    marketMap.forEach((samples, marketName) => {
      const marketTotal = samples.length;
      const marketWins = samples.filter(s => s.predictionCorrect).length;
      const hitRate = Math.round((marketWins / marketTotal) * 1000) / 10;
      const avgExpected = Math.round((samples.reduce((acc, s) => acc + s.modelProbability, 0) / marketTotal) * 10) / 10;
      const marketProfit = samples.reduce((acc, s) => acc + s.profitLoss, 0);
      const roi = Math.round((marketProfit / marketTotal) * 1000) / 10;

      const existingProfile = this.marketProfiles.get(marketName);
      let currentMult = existingProfile ? existingProfile.confidenceMultiplier : 1.0;

      const rawBiasPercent = (hitRate - avgExpected) / 100;
      let desiredChange = Math.min(this.MAX_ADJUSTMENT_PER_CYCLE, Math.max(-this.MAX_ADJUSTMENT_PER_CYCLE, rawBiasPercent * 0.5));

      if (marketTotal < this.MIN_SAMPLE_SIZE_FOR_CALIBRATION) {
        desiredChange = 0;
      }

      const newMult = Math.min(
        this.MAX_MULTIPLIER_BOUND, 
        Math.max(this.MIN_MULTIPLIER_BOUND, Math.round((currentMult + desiredChange) * 1000) / 1000)
      );

      const delta = Math.round((newMult - currentMult) * 1000) / 10;

      let status: 'OPTIMAL' | 'OVERESTIMATED' | 'UNDERESTIMATED' = 'OPTIMAL';
      if (avgExpected - hitRate > 5) status = 'OVERESTIMATED';
      if (hitRate - avgExpected > 5) status = 'UNDERESTIMATED';

      const profile: MarketCalibrationProfile = {
        market: marketName,
        totalSamples: marketTotal,
        wins: marketWins,
        losses: marketTotal - marketWins,
        hitRate,
        expectedHitRate: avgExpected,
        roi,
        confidenceMultiplier: newMult,
        evMultiplier: Math.round((1 + (newMult - 1) * 0.5) * 100) / 100,
        calibrationStatus: status,
        lastRecalibratedAt: timestamp
      };

      this.marketProfiles.set(marketName, profile);
      newMarketProfiles.push(profile);

      if (Math.abs(delta) >= 0.5) {
        cycleLogs.push({
          id: `log_market_${marketName}_${Date.now()}`,
          timestamp,
          targetType: 'MARKET',
          targetName: marketName,
          previousMultiplier: currentMult,
          newMultiplier: newMult,
          deltaPercent: delta,
          historicalHitRate: hitRate,
          expectedHitRate: avgExpected,
          sampleSize: marketTotal,
          reason: `Mercado ${marketName} recalibrado (${delta > 0 ? '+' : ''}${delta}%): Tasa de aciertos ${hitRate}% vs esperada ${avgExpected}%. Estado: ${status}.`
        });
      }
    });

    // 3. CONFIDENCE BUCKETS CALIBRATION
    const buckets: { name: string; min: number; max: number }[] = [
      { name: '50-60%', min: 50, max: 60 },
      { name: '60-70%', min: 60, max: 70 },
      { name: '70-80%', min: 70, max: 80 },
      { name: '80-90%', min: 80, max: 90 },
      { name: '90-100%', min: 90, max: 100 }
    ];

    const confidenceBucketsStats: CalibrationBucketStat[] = buckets.map(b => {
      const bucketSamples = this.learningSamples.filter(s => s.modelProbability >= b.min && s.modelProbability < b.max);
      const bTotal = bucketSamples.length;
      const bWins = bucketSamples.filter(s => s.predictionCorrect).length;
      const observedHit = bTotal > 0 ? Math.round((bWins / bTotal) * 1000) / 10 : (b.min + b.max) / 2;
      const avgPred = bTotal > 0 ? Math.round((bucketSamples.reduce((acc, s) => acc + s.modelProbability, 0) / bTotal) * 10) / 10 : (b.min + b.max) / 2;
      const bias = Math.round((avgPred - observedHit) * 10) / 10;
      
      const mult = Math.min(1.2, Math.max(0.8, Math.round((observedHit / Math.max(1, avgPred)) * 100) / 100));

      return {
        bucketName: b.name,
        minProb: b.min,
        maxProb: b.max,
        totalSamples: bTotal,
        avgPredictedProbability: avgPred,
        observedHitRate: observedHit,
        bias,
        calibrationMultiplier: mult
      };
    });

    // Calculate Overall Calibration Error
    const calibrationError = Math.round(
      confidenceBucketsStats.reduce((acc, b) => acc + Math.abs(b.bias) * (b.totalSamples / Math.max(1, totalSamples)), 0) * 10
    ) / 10;

    // 4. DRIFT DETECTION ENGINE
    // Compare last 25 samples vs historical baseline
    const recentSamples = this.learningSamples.slice(-25);
    const recentWins = recentSamples.filter(s => s.predictionCorrect).length;
    const recentHitRate = recentSamples.length > 0 ? Math.round((recentWins / recentSamples.length) * 1000) / 10 : overallHitRate;
    const recentProfit = recentSamples.reduce((acc, s) => acc + s.profitLoss, 0);
    const recentRoi = recentSamples.length > 0 ? Math.round((recentProfit / recentSamples.length) * 1000) / 10 : overallRoi;

    const performanceDelta = Math.round((recentHitRate - overallHitRate) * 10) / 10;
    const isDriftDetected = performanceDelta < -8.0;

    let driftSeverity: 'NONE' | 'MODERATE' | 'HIGH' | 'CRITICAL' = 'NONE';
    let dampening = 1.0;

    if (performanceDelta < -15.0) {
      driftSeverity = 'CRITICAL';
      dampening = 0.90; // -10% dampening
    } else if (performanceDelta < -10.0) {
      driftSeverity = 'HIGH';
      dampening = 0.93;
    } else if (performanceDelta < -8.0) {
      driftSeverity = 'MODERATE';
      dampening = 0.95;
    }

    if (isDriftDetected) {
      cycleLogs.push({
        id: `log_drift_${Date.now()}`,
        timestamp,
        targetType: 'DRIFT_SAFETY',
        targetName: 'Motor General de Confianza',
        previousMultiplier: 1.0,
        newMultiplier: dampening,
        deltaPercent: Math.round((dampening - 1.0) * 1000) / 10,
        historicalHitRate: overallHitRate,
        expectedHitRate: recentHitRate,
        sampleSize: recentSamples.length,
        reason: `ALERTA DE DERIVA ESTADÍSTICA (${driftSeverity}): El rendimiento reciente de las últimas ${recentSamples.length} muestras (${recentHitRate}%) cayó un ${Math.abs(performanceDelta)}% respecto a la base histórica (${overallHitRate}%). Se aplicó amortiguador de seguridad (-${Math.round((1 - dampening) * 100)}%).`
      });
    }

    const affectedLeagues = newLeagueProfiles.filter(p => p.calibrationStatus === 'DRIFT_DETECTED').map(p => p.league);
    const affectedMarkets = newMarketProfiles.filter(p => p.calibrationStatus === 'OVERESTIMATED').map(p => p.market);

    const driftResult: DriftDetectionResult = {
      isDriftDetected,
      driftSeverity,
      recentHitRate,
      historicalBaselineHitRate: overallHitRate,
      recentRoi,
      historicalRoi: overallRoi,
      performanceDelta,
      affectedLeagues,
      affectedMarkets,
      appliedDampeningFactor: dampening,
      explanation: isDriftDetected
        ? `Se ha detectado deriva estadística reciente: caída de ${Math.abs(performanceDelta)}% en la tasa de aciertos en los últimos ${recentSamples.length} partidos. Factor de atenuación de seguridad del ${Math.round((1 - dampening) * 100)}% activado.`
        : `El modelo se encuentra en equilibrio estocástico. Rendimiento reciente (${recentHitRate}%) alineado con el histórico (${overallHitRate}%).`
    };

    // 5. HISTORICAL LEARNING DIMENSION BREAKDOWN (10 Dimensions)
    const dimensionBreakdown = this.generate10DimensionBreakdown();

    // Store logs in cumulative history
    this.adjustmentLogs.unshift(...cycleLogs);
    // Keep last 50 logs
    this.adjustmentLogs = this.adjustmentLogs.slice(0, 50);

    const report: AdaptiveModelCalibrationReport = {
      timestamp,
      totalLearningSamples: totalSamples,
      overallHitRate,
      overallRoi,
      overallCalibrationError: calibrationError,
      leagueProfiles: newLeagueProfiles,
      marketProfiles: newMarketProfiles,
      confidenceBuckets: confidenceBucketsStats,
      driftResult,
      adjustmentLogs: this.adjustmentLogs,
      dimensionBreakdown,
      safetyLimitsEnforced: true,
      maxCycleAdjustmentAllowed: this.MAX_ADJUSTMENT_PER_CYCLE
    };

    this.lastCalibrationReport = report;
    return report;
  }

  /**
   * Generates detailed performance breakdown across all 10 historical learning dimensions requested:
   * 1. League
   * 2. Market
   * 3. Odds Range
   * 4. Confidence Range
   * 5. DQI Range
   * 6. Elite Score Range
   * 7. Weekday
   * 8. Season Stage
   * 9. Home Team
   * 10. Away Team
   */
  private static generate10DimensionBreakdown(): DimensionBreakdownItem[] {
    const items: DimensionBreakdownItem[] = [];

    // Helper aggregator
    const aggregate = (dimName: string, categoryGetter: (s: LearningSample) => string) => {
      const groups = new Map<string, LearningSample[]>();
      for (const s of this.learningSamples) {
        const cat = categoryGetter(s);
        if (!groups.has(cat)) groups.set(cat, []);
        groups.get(cat)!.push(s);
      }

      groups.forEach((samples, cat) => {
        const total = samples.length;
        const wins = samples.filter(s => s.predictionCorrect).length;
        const hitRate = Math.round((wins / total) * 1000) / 10;
        const avgExp = Math.round((samples.reduce((acc, s) => acc + s.modelProbability, 0) / total) * 10) / 10;
        const totalProfit = samples.reduce((acc, s) => acc + s.profitLoss, 0);
        const avgRoi = Math.round((totalProfit / total) * 1000) / 10;

        items.push({
          dimensionName: dimName,
          category: cat,
          sampleCount: total,
          wins,
          losses: total - wins,
          hitRate,
          expectedHitRate: avgExp,
          bias: Math.round((avgExp - hitRate) * 10) / 10,
          avgRoi
        });
      });
    };

    // 1. Odds Range
    aggregate('Rango de Cuotas', s => {
      if (s.odds < 1.50) return 'Ultra Favorito (< 1.50)';
      if (s.odds < 1.80) return 'Favorito Corto (1.50 - 1.79)';
      if (s.odds < 2.20) return 'Valor Medio (1.80 - 2.19)';
      if (s.odds < 3.00) return 'Cuota Alta (2.20 - 2.99)';
      return 'Outsider (3.00+)';
    });

    // 2. Confidence Range
    aggregate('Rango de Confianza', s => {
      if (s.confidence < 60) return 'Baja (< 60%)';
      if (s.confidence < 70) return 'Media-Baja (60% - 69%)';
      if (s.confidence < 80) return 'Media-Alta (70% - 79%)';
      if (s.confidence < 90) return 'Alta (80% - 89%)';
      return 'Elite (90%+)';
    });

    // 3. DQI Range
    aggregate('Rango de Calidad (DQI)', s => {
      if (s.dqi < 70) return 'DQI Regular (< 70)';
      if (s.dqi < 80) return 'DQI Bueno (70 - 79)';
      if (s.dqi < 90) return 'DQI Excelente (80 - 89)';
      return 'DQI Élite (90+)';
    });

    // 4. Elite Score Range
    aggregate('Rango Elite Score', s => {
      if (s.eliteScore < 60) return 'Score Bajo (< 60)';
      if (s.eliteScore < 75) return 'Score Medio (60 - 74)';
      if (s.eliteScore < 85) return 'Score Alto (75 - 84)';
      return 'Score Élite (85+)';
    });

    // 5. Weekday
    aggregate('Día de la Semana', s => s.weekday);

    // 6. Season Stage
    aggregate('Etapa de Temporada', s => {
      if (s.seasonStage === 'EARLY') return 'Fase Inicial (J1-J10)';
      if (s.seasonStage === 'MID') return 'Fase Media (J11-J28)';
      return 'Fase Final (J29+)';
    });

    // 7. Top Home Teams
    aggregate('Equipo Local', s => s.homeTeam);

    // 8. Top Away Teams
    aggregate('Equipo Visitante', s => s.awayTeam);

    return items;
  }

  /**
   * Calculates the auto-calibrated confidence score for a new prediction, taking into account:
   * - Base model confidence
   * - League calibration multiplier
   * - Market calibration multiplier
   * - Statistical drift dampening safety factor
   */
  public static getCalibratedConfidence(
    baseConfidence: number, 
    league: string, 
    market: string
  ): { calibratedConfidence: number; adjustmentExplanation: string; appliedMultipliers: { leagueMult: number; marketMult: number; driftMult: number } } {
    const leagueProfile = this.leagueProfiles.get(league);
    const marketProfile = this.marketProfiles.get(market);

    const leagueMult = leagueProfile ? leagueProfile.confidenceMultiplier : 1.0;
    const marketMult = marketProfile ? marketProfile.confidenceMultiplier : 1.0;
    
    const lastReport = this.lastCalibrationReport;
    const driftMult = lastReport?.driftResult.isDriftDetected 
      ? lastReport.driftResult.appliedDampeningFactor 
      : 1.0;

    const combinedMult = leagueMult * marketMult * driftMult;
    const rawCalibrated = Math.round(baseConfidence * combinedMult * 10) / 10;
    const calibratedConfidence = Math.min(98, Math.max(20, rawCalibrated));

    const explanations: string[] = [];
    if (leagueMult !== 1.0) explanations.push(`Ajuste por Liga ${league}: ${(leagueMult - 1) > 0 ? '+' : ''}${Math.round((leagueMult - 1) * 100)}%`);
    if (marketMult !== 1.0) explanations.push(`Ajuste por Mercado ${market}: ${(marketMult - 1) > 0 ? '+' : ''}${Math.round((marketMult - 1) * 100)}%`);
    if (driftMult !== 1.0) explanations.push(`Amortiguador por Deriva Estadística: -${Math.round((1 - driftMult) * 100)}%`);

    const adjustmentExplanation = explanations.length > 0
      ? `Confianza Calibrada (${calibratedConfidence}% vs ${baseConfidence}% base): ${explanations.join(' | ')}.`
      : `Confianza Calibrada sin desviación (${calibratedConfidence}%).`;

    return {
      calibratedConfidence,
      adjustmentExplanation,
      appliedMultipliers: {
        leagueMult,
        marketMult,
        driftMult
      }
    };
  }

  public static getLatestReport(): AdaptiveModelCalibrationReport {
    if (!this.lastCalibrationReport) {
      return this.runSelfCalibrationCycle();
    }
    return this.lastCalibrationReport;
  }
}
