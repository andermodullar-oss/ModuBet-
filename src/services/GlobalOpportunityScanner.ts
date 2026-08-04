import { 
  MatchFixture, 
  MarketConfidence, 
  WhyNotBetExplanation, 
  DataQualityIndex, 
  ScannerSettings, 
  League, 
  BettingMarketType,
  ExplainableDecisionReport,
  NoBetMatchEvaluation,
  DailySlateQualityReport
} from '../types/index.js';
import { MarketEngineRegistry } from './markets/MarketEngineRegistry.js';
import { DataQualityEngine, WhyNotBetEngine } from './AnalysisEngine.js';
import { ExplainableIntelligenceEngine } from './ExplainableIntelligenceEngine.js';
import { AdaptiveWeightEngine } from './AdaptiveWeightEngine.js';
import { NoBetIntelligenceEngine } from './NoBetIntelligenceEngine.js';

export interface CompetingMarketRejection {
  marketName: string;
  category: string;
  score: number;
  reason: string;
}

export interface ScannedOpportunity {
  id: string;
  match: MatchFixture;
  opportunity: MarketConfidence;
  whyNotBet: WhyNotBetExplanation;
  dqi: DataQualityIndex;
  globalRank: number;
  passedFilters: boolean;
  score: number; // Elite Opportunity Score (0-100)
  eliteScore: number;
  rejectionReason?: string;
  isElite?: boolean;
  selectionReason?: string;
  competingMarketsCount?: number;
  competingMarketsRejections?: CompetingMarketRejection[];
  positiveFactors?: string[];
  explainableReport?: ExplainableDecisionReport;
  noBetEvaluation?: NoBetMatchEvaluation;
}

export interface GlobalScanResult {
  approvedOpportunities: ScannedOpportunity[];
  rejectedOpportunities: ScannedOpportunity[];
  totalFixturesScanned: number;
  totalMarketsScanned: number;
  fixturesWithApprovedOps: number;
  settingsUsed: ScannerSettings;
  dailySlateReport?: DailySlateQualityReport;
  noBetEvaluations?: NoBetMatchEvaluation[];
}

export const DEFAULT_SCANNER_SETTINGS: ScannerSettings = {
  enabledCompetitions: [
    'Premier League',
    'La Liga',
    'Serie A',
    'Bundesliga',
    'Ligue 1',
    'UEFA Champions League',
    'Brasileirão',
    'Copa Libertadores'
  ],
  enabledBettingMarkets: [
    'RESULT_1X2',
    'GOALS_OVER_UNDER',
    'BTTS',
    'DOUBLE_CHANCE',
    'DRAW_NO_BET',
    'HANDICAP',
    'CORNERS',
    'CARDS'
  ],
  minConfidence: 65,
  minDQI: 60,
  minEV: 2.0,
  minOdds: 1.25,
  maxOdds: 4.50,
  riskMode: 'CONSERVADOR',
  onlyRealApi: true,
  maxDisplayedOps: 10,
  eliteMode: false,
  minCompositeScore: 60
};

export class GlobalOpportunityScanner {
  /**
   * Phase 5 Proprietary Score: EliteOpportunityScore (0–100)
   * Determines ranking using 9 weighted quantitative dimensions + Odds Quality Adjustment.
   *
   * Weights:
   * Expected Value .............. 20 pts
   * Model Confidence ............ 20 pts
   * DQI ......................... 15 pts
   * Model/Market Alignment ...... 10 pts
   * Odds Reliability ............ 10 pts
   * Market Stability ............ 10 pts
   * Historical Model Accuracy ... 5 pts
   * Line Movement ............... 5 pts
   * Kelly Fraction .............. 5 pts
   */
  public static calculateEliteOpportunityScore(
    op: MarketConfidence,
    dqi: DataQualityIndex,
    match: MatchFixture
  ): number {
    // 1. Expected Value (0 - 20 pts): 0% EV = 0 pts, 10%+ EV = 20 pts
    const evVal = op.expectedValue > 0 ? op.expectedValue : 0;
    const evPts = Math.min(20, Math.max(0, evVal * 2.0));

    // 2. Model Confidence (0 - 20 pts): 50% conf = 0, 100% conf = 20
    const confPts = Math.min(20, Math.max(0, (op.confidenceScore - 50) * 0.4));

    // 3. DQI Score (0 - 15 pts): 0-100 DQI -> 0-15 pts
    const dqiPts = Math.min(15, Math.max(0, (dqi.score / 100) * 15));

    // 4. Model/Market Alignment (0 - 10 pts)
    const alignmentPts = Math.min(10, Math.max(0, op.valueEdge * 0.8));

    // 5. Odds Reliability (0 - 10 pts)
    const isRealApi = match.dataOrigin === 'REAL_API' || match.odds?.origin === 'REAL_API' || op.metricOrigin === 'REAL_API_FACT';
    const oddsReliabilityPts = isRealApi ? 10 : 0;

    // 6. Market Stability (0 - 10 pts)
    let stabilityPts = 7;
    if (match.oddsMovement?.movementType === 'STEAM_MOVE' || match.oddsMovement?.movementType === 'SHARP_MONEY') {
      stabilityPts = 10;
    } else if (match.oddsMovement?.movementType === 'LARGE_DRIFT') {
      stabilityPts = 3;
    }

    // 7. Historical Model Accuracy (0 - 5 pts)
    const accuracyPts = 4.0; // 80% baseline historical accuracy -> 4.0 pts

    // 8. Line Movement (0 - 5 pts)
    let lineMovementPts = 3.0;
    if (match.oddsMovement?.direction === 'DROPPING') lineMovementPts = 5.0;
    else if (match.oddsMovement?.direction === 'RISING') lineMovementPts = 1.0;

    // 9. Kelly Fraction (0 - 5 pts)
    const kellyDec = op.kellyDecimal ?? (parseFloat(op.kellyStake.replace('%', '')) / 100);
    const kellyPts = Math.min(5, Math.max(0, kellyDec * 100 * 1.5));

    // 10. Odds Quality Adjustment (Penalize Extreme Odds)
    // Odds 1.40–2.40: Maximum quality (0 penalty)
    // Odds 2.40–3.20: Small penalty (-3 pts)
    // Odds 3.20–5.00: Moderate penalty (-7 pts)
    // Above 5.00: Strong penalty (-15 pts)
    let oddsQualityPenalty = 0;
    if (op.odds < 1.30) oddsQualityPenalty = 4;
    else if (op.odds >= 1.40 && op.odds <= 2.40) oddsQualityPenalty = 0;
    else if (op.odds > 2.40 && op.odds <= 3.20) oddsQualityPenalty = 3;
    else if (op.odds > 3.20 && op.odds <= 5.00) oddsQualityPenalty = 7;
    else if (op.odds > 5.00) oddsQualityPenalty = 15;

    const rawTotal = evPts + confPts + dqiPts + alignmentPts + oddsReliabilityPts + stabilityPts + accuracyPts + lineMovementPts + kellyPts - oddsQualityPenalty;

    return parseFloat(Math.min(100, Math.max(0, rawTotal)).toFixed(1));
  }

  /**
   * Scans all fixtures with Phase 5 Professional Calibration & Quality Filters:
   * 1. Per-Match Market Collapsing (One primary recommendation per fixture unless independent & both Elite)
   * 2. Elite Opportunity Score ranking
   * 3. Penalty for extreme odds (>2.40 small, >3.20 moderate, >5.00 strong)
   * 4. Dynamic DQI
   * 5. Selection explanations & competing market rejections
   * 6. Capital preservation first (0 approved ops if no fixture meets Elite standards)
   */
  public static scan(
    fixtures: MatchFixture[],
    userSettings?: Partial<ScannerSettings>
  ): GlobalScanResult {
    const settings: ScannerSettings = {
      ...DEFAULT_SCANNER_SETTINGS,
      ...userSettings
    };

    const maxDisplayed = settings.maxDisplayedOps ?? 10;
    const minCompositeThreshold = settings.minCompositeScore ?? 60;

    const todayStartMs = new Date().setHours(0, 0, 0, 0);
    const sevenDaysEndMs = todayStartMs + (8 * 86400 * 1000) - 1;

    // 1. Fixtures Collection: Filter by enabled competitions, REAL_API requirement & Temporal Integrity
    const targetFixtures = fixtures.filter(m => {
      const matchLeague = m.league as League;
      const leagueEnabled = settings.enabledCompetitions.includes(matchLeague);
      const isRealApiMatch = m.dataOrigin === 'REAL_API' || m.odds?.origin === 'REAL_API' || m.odds?.origin === 'REAL_API_FACT';
      
      if ((settings.onlyRealApi || settings.eliteMode) && !isRealApiMatch) return false;
      if (!leagueEnabled) return false;

      // Temporal Integrity Protection: Scanner only evaluates actionable betting events
      const statusStr = m.status as string;
      const isLive = statusStr === 'LIVE' || statusStr === 'IN_PLAY' || statusStr === 'PAUSED';
      const isUpcoming = statusStr === 'UPCOMING' || statusStr === 'SCHEDULED' || statusStr === 'TIMED' || statusStr === 'SCHEDULED_TIMED';

      // Reject finished, awarded, postponed, cancelled, suspended
      if (!isLive && !isUpcoming) return false;

      // Date window check: match Date/Time must be >= today AND <= today + 7 days
      const matchDateStr = m.matchDate;
      const kickoffTimeStr = m.kickoffTime || '00:00';
      const matchTimestamp = new Date(`${matchDateStr}T${kickoffTimeStr}:00Z`).getTime();

      if (!isLive && matchTimestamp < todayStartMs) return false;
      if (matchTimestamp > sevenDaysEndMs) return false;

      return true;
    });

    let totalMarketsScanned = 0;
    const allEvaluatedOps: {
      op: MarketConfidence;
      match: MatchFixture;
      dqi: DataQualityIndex;
      whyNotBet: WhyNotBetExplanation;
      eliteScore: number;
      isRealApi: boolean;
      passesKelly: boolean;
      passesBaseFilters: boolean;
      rejectionReason: string;
      isElite: boolean;
      noBetEvaluation?: NoBetMatchEvaluation;
    }[] = [];

    const conservativeThreshold = settings.riskMode === 'CONSERVADOR' ? 75 : settings.riskMode === 'AGRESIVO' ? 55 : 65;
    const allNoBetEvaluations: NoBetMatchEvaluation[] = [];

    // Evaluate all market engines across target fixtures
    for (const match of targetFixtures) {
      const dqi = DataQualityEngine.calculateDQI(match);

      const marketResults = MarketEngineRegistry.evaluateMatch(
        match,
        undefined,
        settings.enabledBettingMarkets
      );

      totalMarketsScanned += marketResults.length;

      // PHASE 9: No Bet Intelligence Match Evaluation
      const rawOpsForCal = marketResults.map(rawOp => {
        const cal = AdaptiveWeightEngine.getCalibratedConfidence(rawOp.confidenceScore, match.league, rawOp.marketName);
        return {
          ...rawOp,
          confidenceScore: cal.calibratedConfidence
        };
      });

      const noBetEval = NoBetIntelligenceEngine.evaluateMatch(match, rawOpsForCal, dqi);
      allNoBetEvaluations.push(noBetEval);

      for (const op of rawOpsForCal) {
        const whyNotBet = WhyNotBetEngine.evaluate(
          op, 
          dqi, 
          conservativeThreshold, 
          match.oddsMovement
        );

        const eliteScore = this.calculateEliteOpportunityScore(op, dqi, match);
        const isRealApi = match.dataOrigin === 'REAL_API' || match.odds?.origin === 'REAL_API' || op.metricOrigin === 'REAL_API_FACT';

        const kellyNumeric = op.kellyDecimal ?? (parseFloat(op.kellyStake.replace('%', '')) / 100);
        const passesKelly = kellyNumeric > 0 && op.kellyStake !== '0%';

        const passesRealApi = !settings.onlyRealApi || isRealApi;
        const passesOdds = op.odds >= settings.minOdds && op.odds <= settings.maxOdds;
        const passesConfidence = op.confidenceScore >= settings.minConfidence;
        const passesDQI = dqi.score >= settings.minDQI;
        const passesEV = op.expectedValue >= settings.minEV && op.isPositiveEV && op.expectedValue > 0;
        const passesWhyNotBet = whyNotBet.isBetRecommended;
        const passesEliteScore = eliteScore >= minCompositeThreshold;
        const passesNoBetEngine = noBetEval.isMatchApprovedForBetting;

        let passesRiskMode = true;
        if (settings.riskMode === 'CONSERVADOR') {
          passesRiskMode = op.riskTier === 'RIESGO_CONTROLADO' || op.riskTier === 'RIESGO_BAJO';
        } else if (settings.riskMode === 'BALANCEADO') {
          passesRiskMode = op.riskTier !== 'RIESGO_ALTO';
        }

        const isElite = isRealApi && op.confidenceScore >= 85 && dqi.score >= 80 && op.expectedValue >= 5.0 && passesKelly && op.odds <= 5.0;

        let passesBaseFilters = passesRealApi && passesOdds && passesConfidence && passesDQI && passesEV && passesWhyNotBet && passesRiskMode && passesKelly && passesEliteScore && passesNoBetEngine;

        if (settings.eliteMode) {
          passesBaseFilters = passesBaseFilters && isElite;
        }

        let rejectionReason = 'Aprobado';
        if (!isRealApi && settings.onlyRealApi) rejectionReason = 'Cuotas de API Real requeridas';
        else if (!passesNoBetEngine) rejectionReason = `Preservación de Capital (No Bet Score: ${noBetEval.noBetScore}/100)`;
        else if (!passesEV) rejectionReason = `EV insuficiente (+${op.expectedValue}% vs mín +${settings.minEV}%)`;
        else if (!passesConfidence) rejectionReason = `Confianza modelo baja (${op.confidenceScore}% vs mín ${settings.minConfidence}%)`;
        else if (!passesDQI) rejectionReason = `DQI bajo (${dqi.score}/100 vs mín ${settings.minDQI})`;
        else if (!passesKelly) rejectionReason = 'Kelly Criterion es 0.0% (Sin ventaja suficiente)';
        else if (!passesWhyNotBet) rejectionReason = whyNotBet.primaryReason;
        else if (!passesRiskMode) rejectionReason = `Riesgo fuera del perfil ${settings.riskMode}`;
        else if (!passesEliteScore) rejectionReason = `Elite Score bajo (${eliteScore}/100 vs mín ${minCompositeThreshold})`;
        else if (settings.eliteMode && !isElite) rejectionReason = 'No cumple los criterios de Modo Élite (Conf 85%, DQI 80, EV 5%, Cuota <=5.0)';

        allEvaluatedOps.push({
          op,
          match,
          dqi,
          whyNotBet,
          eliteScore,
          isRealApi,
          passesKelly,
          passesBaseFilters,
          rejectionReason,
          isElite,
          noBetEvaluation: noBetEval
        });
      }
    }

    // PHASE 5 — REQUIREMENT 1: PER-MATCH MARKET COLLAPSING (ONE PRIMARY OPPORTUNITY PER MATCH)
    // Group evaluated opportunities by match ID
    const matchGroups = new Map<string, typeof allEvaluatedOps>();
    for (const item of allEvaluatedOps) {
      const matchId = item.match.id;
      if (!matchGroups.has(matchId)) {
        matchGroups.set(matchId, []);
      }
      matchGroups.get(matchId)!.push(item);
    }

    const approvedScannedOps: ScannedOpportunity[] = [];
    const rejectedScannedOps: ScannedOpportunity[] = [];

    for (const [matchId, matchOps] of matchGroups.entries()) {
      // Sort all evaluated ops for this fixture by Elite Opportunity Score descending
      matchOps.sort((a, b) => b.eliteScore - a.eliteScore);

      const passedOps = matchOps.filter(o => o.passesBaseFilters);
      const failedOps = matchOps.filter(o => !o.passesBaseFilters);

      // Record failed ops as rejected
      for (const item of failedOps) {
        rejectedScannedOps.push({
          id: item.op.id,
          match: item.match,
          opportunity: item.op,
          whyNotBet: item.whyNotBet,
          dqi: item.dqi,
          globalRank: 0,
          passedFilters: false,
          score: item.eliteScore,
          eliteScore: item.eliteScore,
          rejectionReason: item.rejectionReason,
          isElite: item.isElite
        });
      }

      if (passedOps.length === 0) continue;

      // Select the #1 top-scoring market for this match
      const primaryItem = passedOps[0];

      // Competing markets for this fixture that lost
      const competingRejections: CompetingMarketRejection[] = [];

      // Check remaining passed ops for this match
      for (let i = 1; i < passedOps.length; i++) {
        const secondary = passedOps[i];

        // Check if secondary is statistically independent (e.g. CORNERS vs CARDS, or AMBOS_MARCAN vs CORNERS)
        const isIndependent = 
          (primaryItem.op.category === 'CORNERES' && secondary.op.category === 'TARJETAS') ||
          (primaryItem.op.category === 'TARJETAS' && secondary.op.category === 'CORNERES') ||
          (primaryItem.op.category === 'AMBOS_MARCAN' && secondary.op.category === 'CORNERES') ||
          (primaryItem.op.category === 'CORNERES' && secondary.op.category === 'AMBOS_MARCAN') ||
          (primaryItem.op.category === 'GOLES' && secondary.op.category === 'TARJETAS');

        const allowBoth = isIndependent && primaryItem.isElite && secondary.isElite;

        if (allowBoth) {
          // Allow secondary independent elite market
          const secondaryPosFactors = [
            `EV (+${secondary.op.expectedValue}%)`,
            `Confianza (${secondary.op.confidenceScore}%)`,
            `DQI (${secondary.dqi.score}/100)`,
            `Kelly (${secondary.op.kellyStake})`,
            `Cuota @${secondary.op.odds}`
          ];

          approvedScannedOps.push({
            id: secondary.op.id,
            match: secondary.match,
            opportunity: secondary.op,
            whyNotBet: secondary.whyNotBet,
            dqi: secondary.dqi,
            globalRank: 0,
            passedFilters: true,
            score: secondary.eliteScore,
            eliteScore: secondary.eliteScore,
            isElite: secondary.isElite,
            selectionReason: `Este mercado secundario independiente alcanzón un Elite Opportunity Score excepcional (${secondary.eliteScore}/100) en la categoría ${secondary.op.category}.`,
            positiveFactors: secondaryPosFactors
          });
        } else {
          // Collapse correlated/competing market
          const collapseReason = `Descartado en favor de '${primaryItem.op.marketName}' que obtuvo un Elite Score superior (${primaryItem.eliteScore}/100 vs ${secondary.eliteScore}/100)`;
          
          competingRejections.push({
            marketName: secondary.op.marketName,
            category: secondary.op.category,
            score: secondary.eliteScore,
            reason: collapseReason
          });

          rejectedScannedOps.push({
            id: secondary.op.id,
            match: secondary.match,
            opportunity: secondary.op,
            whyNotBet: secondary.whyNotBet,
            dqi: secondary.dqi,
            globalRank: 0,
            passedFilters: false,
            score: secondary.eliteScore,
            eliteScore: secondary.eliteScore,
            rejectionReason: collapseReason,
            isElite: secondary.isElite
          });
        }
      }

      const positiveFactors = [
        `EV (+${primaryItem.op.expectedValue}%)`,
        `Confianza Modelo (${primaryItem.op.confidenceScore}%)`,
        `Calidad Datos DQI (${primaryItem.dqi.score}/100)`,
        `Gestión Kelly (${primaryItem.op.kellyStake})`,
        `Cuota de Mercado @${primaryItem.op.odds}`
      ];

      const selectionReason = `Este mercado fue seleccionado porque alcanzó el Elite Opportunity Score más alto (${primaryItem.eliteScore}/100) entre todos los ${matchOps.length} mercados evaluados para este partido.`;

      const allMatchOps = matchOps.map(mo => mo.op);
      const explainableReport = ExplainableIntelligenceEngine.generateReport(
        primaryItem.op,
        primaryItem.match,
        primaryItem.dqi,
        primaryItem.whyNotBet,
        allMatchOps,
        primaryItem.eliteScore
      );

      approvedScannedOps.push({
        id: primaryItem.op.id,
        match: primaryItem.match,
        opportunity: primaryItem.op,
        whyNotBet: primaryItem.whyNotBet,
        dqi: primaryItem.dqi,
        globalRank: 0,
        passedFilters: true,
        score: primaryItem.eliteScore,
        eliteScore: primaryItem.eliteScore,
        isElite: primaryItem.isElite,
        selectionReason,
        competingMarketsCount: matchOps.length - 1,
        competingMarketsRejections: competingRejections,
        positiveFactors,
        explainableReport
      });
    }

    // Sort approved globally by Elite Opportunity Score descending, then EV descending
    approvedScannedOps.sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return b.opportunity.expectedValue - a.opportunity.expectedValue;
    });

    approvedScannedOps.forEach((item, index) => {
      item.globalRank = index + 1;
    });

    // Rank rejected by score descending
    rejectedScannedOps.sort((a, b) => b.score - a.score);
    rejectedScannedOps.forEach((item, index) => {
      item.globalRank = index + 1;
    });

    // Prune/slice to maxDisplayedOps (e.g. Top 10)
    const displayedApproved = approvedScannedOps.slice(0, maxDisplayed);

    const uniqueApprovedFixtures = new Set(displayedApproved.map(o => o.match.id)).size;

    const dailySlateReport = NoBetIntelligenceEngine.evaluateDailySlate(allNoBetEvaluations);

    return {
      approvedOpportunities: displayedApproved,
      rejectedOpportunities: rejectedScannedOps,
      totalFixturesScanned: targetFixtures.length,
      totalMarketsScanned,
      fixturesWithApprovedOps: uniqueApprovedFixtures,
      settingsUsed: settings,
      dailySlateReport,
      noBetEvaluations: allNoBetEvaluations
    };
  }
}

