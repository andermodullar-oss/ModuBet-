export type League = 
  | 'Premier League'
  | 'La Liga'
  | 'Serie A'
  | 'Bundesliga'
  | 'Ligue 1'
  | 'UEFA Champions League'
  | 'Brasileirão'
  | 'Copa Libertadores';

export type MatchStatus = 'UPCOMING' | 'LIVE' | 'FINISHED';
export type DataOrigin = 'SIMULATED' | 'REAL_API';
export type MetricOrigin = 
  | 'REAL_API_FACT' 
  | 'CALCULATED_STAT' 
  | 'MODEL_PROJECTED' 
  | 'SIMULATED_FALLBACK'
  | 'REAL_API'
  | 'CALCULATED'
  | 'MODEL_ESTIMATION'
  | 'MULTI_SOURCE'
  | 'UNKNOWN'
  | 'UNAVAILABLE';

export interface MetricDataAudit {
  metricName: string;
  value: string | number;
  origin: MetricOrigin;
  sourceDescription: string;
}

export interface DataIntegrityAudit {
  primaryOrigin: DataOrigin;
  providerName: string;
  auditedAt: string;
  apiFactsCount: number;
  calculatedStatsCount: number;
  modelProjectionsCount: number;
  simulatedCount: number;
  metrics: MetricDataAudit[];
}

export interface DetailedInjury {
  player: string;
  position: 'GK' | 'DEF' | 'MID' | 'FWD';
  reason: string;
  status: 'OUT' | 'DOUBTFUL';
  expectedReturn?: string;
  origin?: MetricOrigin;
}

export interface LineupPlayer {
  name: string;
  number: number;
  position: 'GK' | 'DEF' | 'MID' | 'FWD';
  isCaptain?: boolean;
  rating?: number;
}

export interface MatchLineup {
  formation: string; // e.g. "4-3-3", "4-2-3-1"
  startingEleven: LineupPlayer[];
  substitutes: LineupPlayer[];
  status?: 'CONFIRMED' | 'EXPECTED' | 'UNAVAILABLE';
  origin?: MetricOrigin;
}

export interface DetailedFormMatch {
  date: string;
  opponent: string;
  competition: string;
  isHome: boolean;
  score: string;
  xG: number;
  xGA: number;
  corners: number;
  cards: number;
  result: 'W' | 'D' | 'L';
}

export interface TeamStats {
  name: string;
  logo: string;
  shortName: string;
  position?: number | null;
  positionLabel?: string;
  positionOrigin?: MetricOrigin;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  homeGoalsFor?: number;
  homeGoalsAgainst?: number;
  awayGoalsFor?: number;
  awayGoalsAgainst?: number;
  xGFor: number;
  xGAgainst: number;
  homeXG?: number;
  awayXG?: number;
  recentForm: ('W' | 'D' | 'L')[];
  formOrigin?: MetricOrigin;
  statsOrigin?: MetricOrigin;
  detailedForm?: DetailedFormMatch[];
  avgPossession: number;
  avgShotsOnTarget: number;
  avgCorners: number;
  avgCards: number;
  cleanSheetRate: number; // percentage
  failedToScoreRate: number; // percentage
  keyInjuries: string[];
  injuryDetails?: DetailedInjury[];
  lineup?: MatchLineup;
}

export interface HeadToHeadRecord {
  date: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  competition: string;
  origin?: MetricOrigin;
}

export interface BettingOdds {
  homeWin: number;
  draw: number;
  awayWin: number;
  over25: number;
  under25: number;
  over15?: number;
  bttsYes: number;
  bttsNo: number;
  homeOver15?: number;
  cornersOver85?: number;
  cardsOver35?: number;
  dnbHome?: number;
  openingHomeWin?: number;
  openingDraw?: number;
  openingAwayWin?: number;
  openingOver25?: number;
  closingHomeWin?: number;
  closingDraw?: number;
  closingAwayWin?: number;
  marketAverageHomeWin?: number;
  marketAverageDraw?: number;
  marketAverageAwayWin?: number;
  origin?: MetricOrigin;
}

export interface BookmakerOddsFeed {
  providerName: string; // e.g. "The Odds API", "API-Football Odds", "OddsAPI.io", "Bet365"
  bookmakerKey: string;
  bookmakerTitle: string;
  openingOdds: BettingOdds;
  currentOdds: BettingOdds;
  closingOdds?: BettingOdds;
  marketAverage: BettingOdds;
  lastUpdated: string;
  impliedProbabilities: {
    homeWin: number;
    draw: number;
    awayWin: number;
    over25: number;
    bttsYes: number;
  };
}

export interface OddsSnapshot {
  timestamp: string;
  bookmaker: string;
  homeWin: number;
  draw: number;
  awayWin: number;
  over25: number;
  under25: number;
  bttsYes: number;
}

export type MovementType = 'STEAM_MOVE' | 'SHARP_MONEY' | 'REVERSE_LINE_MOVEMENT' | 'LARGE_DRIFT' | 'STABLE';

export interface OddsMovementAnalysis {
  movementType: MovementType;
  direction: 'DROPPING' | 'RISING' | 'NEUTRAL';
  driftPercentage: number;
  description: string;
  history: OddsSnapshot[];
  sharpBias: 'HOME' | 'AWAY' | 'OVER' | 'UNDER' | 'NONE';
  origin: MetricOrigin;
}

export interface MatchEnrichmentDetails {
  stadium?: { name: string; city: string; capacity?: number; origin: MetricOrigin };
  weather?: { temperatureC: number; condition: string; humidityPct: number; windKmH: number; rainProbabilityPct: number; origin: MetricOrigin };
  referee?: { name: string; yellowCardsPerGame: number; redCardsPerGame: number; penaltyRatePct: number; origin: MetricOrigin };
  travelDistanceKm?: { home: number; away: number; origin: MetricOrigin };
  restDays?: { home: number; away: number; origin: MetricOrigin };
  competitionImportance?: { home: 'ALTA' | 'CRÍTICA' | 'MEDIA' | 'BAJA'; away: 'ALTA' | 'CRÍTICA' | 'MEDIA' | 'BAJA'; origin: MetricOrigin };
  coaches?: { homeCoach: string; awayCoach: string; origin: MetricOrigin };
}

export type ProviderStatus = 'ACTIVE' | 'CONNECTED' | 'DEGRADED' | 'OFFLINE' | 'FALLBACK' | 'WAITING_API_KEY' | 'RATE_LIMITED' | 'ERROR';
export type ProviderCategory = 'FOOTBALL_DATA' | 'ODDS' | 'LINEUP' | 'INJURY' | 'WEATHER' | 'REFEREE' | 'XG';

export interface ProviderMeta {
  sourceId: string;
  sourceName: string;
  category: ProviderCategory;
  status: ProviderStatus;
  lastUpdate: string;
  qualityScore: number; // 0 - 100
  responseTimeMs: number;
  fallbackHandling: string;
}

export interface MatchFixture {
  id: string;
  league: League;
  country: string;
  matchDate: string;
  kickoffTime: string;
  status: MatchStatus;
  minute?: number;
  homeTeam: TeamStats;
  awayTeam: TeamStats;
  headToHead: HeadToHeadRecord[];
  odds: BettingOdds;
  oddsFeeds?: BookmakerOddsFeed[];
  oddsMovement?: OddsMovementAnalysis;
  enrichment?: MatchEnrichmentDetails;
  lineups?: {
    home: MatchLineup;
    away: MatchLineup;
  };
  dataOrigin?: DataOrigin;
  providerName?: string;
  activeProviders?: ProviderMeta[];
  lastUpdated?: string;
}

export interface DataSourceStatus {
  isSimulated: boolean;
  providerName: string;
  lastUpdated: string;
  apiConfigured: boolean;
  cacheHit?: boolean;
  quotaRemaining?: number;
  activeProviders?: ProviderMeta[];
}

export interface FactorContribution {
  factorName: string;
  impactValue: number;
  description: string;
  type: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
}

export interface XaiExplanation {
  baseProbability: number;
  finalProbability: number;
  contributions: FactorContribution[];
  summaryText: string;
}

export interface DataQualityIndex {
  score: number; // 0 - 100
  ratingLabel: 'EXCELENTE' | 'BUENO' | 'ACEPTABLE' | 'DEBIL' | 'POBRE' | 'LIMITADO' | 'CRÍTICO';
  statusText: string;
  warningMessage?: string | null;
  breakdown: {
    recentMatchesCountScore: number; // / 20
    homeAwayStatsScore: number; // / 20
    leagueTableCompletenessScore: number; // / 15
    injuryInfoScore: number; // / 15
    lineupInfoScore: number; // / 10
    h2hAvailabilityScore: number; // / 10
    oddsAvailabilityScore: number; // / 10
  };
  missingMetrics: string[];
}

export interface ConfidenceComponent {
  score: number;
  weight: number;
  maxScore: number;
  label: string;
  explanation: string;
}

export interface ModelConfidenceBreakdown {
  overallScore: number;
  formula: string;
  components: {
    dqi: ConfidenceComponent;
    sampleSize: ConfidenceComponent;
    homeAwayDepth: ConfidenceComponent;
    formStability: ConfidenceComponent;
    modelMarketAlignment: ConfidenceComponent;
    oddsReliability: ConfidenceComponent;
  };
  explanationText: string;
}

export type MarketCategory = 'RESULTADO' | 'GOLES' | 'AMBOS_MARCAN' | 'EQUIPO_GOLES' | 'CORNERES' | 'TARJETAS' | 'HANDICAP';

export interface MarketConfidence {
  id: string;
  category: MarketCategory;
  marketName: string;
  confidenceScore: number; // 0 - 100
  starRating: number; // 1 to 5 stars
  odds: number; // Bookmaker Odds
  fairOdds: number; // Fair Odds = 1 / Probability
  valueEdge: number; // (Bookmaker Odds / Fair Odds - 1) * 100
  riskTier: 'RIESGO_CONTROLADO' | 'RIESGO_BAJO' | 'RIESGO_MEDIO' | 'RIESGO_ALTO' | 'NOT_VALIDATED' | 'NO_BET' | 'INSUFFICIENT_DATA';
  aiRationale: string;
  supportingStats: string[];
  
  predictionProbability: number;
  expectedValue: number;
  valueClassification: 'ELITE_VALUE' | 'STRONG_VALUE' | 'MODERATE_VALUE' | 'WEAK_VALUE' | 'AVOID';
  kellyStake: '0%' | '0.5%' | '1%' | '2%' | '3%';
  kellyDecimal: number;
  riskScoreLabel: 'LOW' | 'MEDIUM' | 'HIGH' | 'EXTREME';
  recommendationLabel: 'EXCELLENT_VALUE' | 'GOOD_VALUE' | 'SMALL_EDGE' | 'NO_VALUE' | 'AVOID';
  recommendationText: string;
  recommendedPick?: string;
  isPositiveEV: boolean;
  modelConfidence?: number;
  confidenceBreakdown?: ModelConfidenceBreakdown;
  dataQualityScore?: number;
  factorContributions?: FactorContribution[];
  xaiExplanation?: XaiExplanation;
  reliabilityWarnings?: string[];
  metricOrigin: MetricOrigin;
}

export type ModuBetClassification = 'ELITE' | 'EXCELLENT' | 'GOOD' | 'MODERATE' | 'AVOID';

export interface ModuBetScoreBreakdown {
  score: number; // 0 - 100
  classification: ModuBetClassification;
  components: {
    dqiContribution: { points: number; weight: number; maxPoints: number; description: string };
    expectedValueContribution: { points: number; weight: number; maxPoints: number; description: string };
    marketStabilityContribution: { points: number; weight: number; maxPoints: number; description: string };
    modelAccuracyContribution: { points: number; weight: number; maxPoints: number; description: string };
    formReliabilityContribution: { points: number; weight: number; maxPoints: number; description: string };
    dataFreshnessContribution: { points: number; weight: number; maxPoints: number; description: string };
    riskProfileContribution: { points: number; weight: number; maxPoints: number; description: string };
  };
  mathematicalFormula: string;
  explanationText: string;
}

export interface ApprovedOpportunitySummary {
  marketName: string;
  confidenceScore: number;
  modelProbability: number;
  fairOdds: number;
  bookmakerOdds: number;
  expectedValue: number;
  kellyRecommendation: string;
  mainSupportingFactors: string[];
  mainRisks: string[];
}

export interface RejectedOpportunityBreakdown {
  hasNegativeEV: boolean;
  isLowConfidence: boolean;
  isPoorDataQuality: boolean;
  hasExcessiveMarketUncertainty: boolean;
  hasMissingInformation: boolean;
  missingDetails: string[];
  evDetails?: string;
  confidenceDetails?: string;
  dataQualityDetails?: string;
  marketUncertaintyDetails?: string;
}

export interface WhyNotBetExplanation {
  isBetRecommended: boolean;
  primaryReason: string;
  detailedReasons: string[];
  educationalAdvice: string;
  opportunitySummary?: ApprovedOpportunitySummary;
  rejectionBreakdown?: RejectedOpportunityBreakdown;
}

export interface AIAnalysisReport {
  matchId: string;
  generatedAt: string;
  matchOverview: string;
  tacticalBreakdown: {
    homeStyle: string;
    awayStyle: string;
    keyTacticalClash: string;
  };
  probabilisticModel: {
    homeWinProb: number;
    drawProb: number;
    awayWinProb: number;
    expectedGoalsHome: number;
    expectedGoalsAway: number;
    mostLikelyScores: { score: string; probability: number }[];
  };
  marketRankings: MarketConfidence[];
  topOpportunity: MarketConfidence | null;
  keyFactors: {
    bullet: string;
    impact: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
    origin?: MetricOrigin;
  }[];
  verdict: string;
  conservativeThreshold?: number;
  performanceAnalysis?: MatchPerformanceAnalysis;
  dataIntegrityAudit?: DataIntegrityAudit;

  dqi?: DataQualityIndex;
  overallModelConfidence?: number;
  confidenceBreakdown?: ModelConfidenceBreakdown;
  overallDataQuality?: number;
  moduBetScore?: ModuBetScoreBreakdown;
  whyNotBet?: WhyNotBetExplanation;
  oddsMovement?: OddsMovementAnalysis;
  enrichment?: MatchEnrichmentDetails;
  multiSourceStatus?: ProviderMeta[];
  reliabilityWarnings?: string[];
}

export interface TeamPerformanceSummary {
  teamName: string;
  last5Form: ('W' | 'D' | 'L')[];
  last10Form: ('W' | 'D' | 'L')[];
  winRate5: number;
  winRate10: number;
  pointsPerMatch5: number;
  avgGoalsScored5: number;
  avgGoalsConceded5: number;
  homeWinRate?: number;
  awayWinRate?: number;
  homeGoalsScoredAvg?: number;
  homeGoalsConcededAvg?: number;
  awayGoalsScoredAvg?: number;
  awayGoalsConcededAvg?: number;
  cleanSheetRate: number;
  failedToScoreRate: number;
  xGAvg: number;
  xGAAvg: number;
  metricProvenance?: Record<string, MetricOrigin>;
}

export interface MatchPerformanceAnalysis {
  homePerformance: TeamPerformanceSummary;
  awayPerformance: TeamPerformanceSummary;
  h2hSummary: {
    totalPlayed: number;
    homeWins: number;
    draws: number;
    awayWins: number;
    avgTotalGoals: number;
    bttsRate: number;
  };
  confidenceMetrics: {
    formWeight: number;
    goalTrendWeight: number;
    homeAdvantageWeight: number;
    standingWeight: number;
    h2hWeight: number;
  };
}

export interface HistoryItem {
  id: string;
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  league: League;
  matchDate: string;
  pick: string;
  odds: number;
  confidence: number;
  status: 'PENDING' | 'WON' | 'LOST' | 'VOID';
  actualScore?: string;
  analysisReport: AIAnalysisReport;
  createdAt: string;
}

export interface AccuracyStats {
  totalAnalyzed: number;
  totalFinished: number;
  wins: number;
  losses: number;
  voids: number;
  hitRate: number;
  yieldPercentage: number;
  profitUnits: number;
  byConfidence: {
    high: { count: number; won: number; rate: number };
    medium: { count: number; won: number; rate: number };
    low: { count: number; won: number; rate: number };
  };
  byLeague: {
    league: League;
    total: number;
    hitRate: number;
  }[];
}

export interface SystemSettings {
  language: 'ES' | 'EN';
  oddsFormat: 'DECIMAL' | 'AMERICAN' | 'FRACTIONAL';
  riskTolerance: 'CONSERVADOR' | 'BALANCEADO' | 'AGRESIVO';
  minConfidenceFilter: number;
  conservativeMode: boolean;
  conservativeThreshold: number;
  autoScanInterval: number;
  selectedLeagues: League[];
  dataProvider: 'SIMULATED_PRO' | 'FOOTBALL_DATA_API';
}

export type BettingMarketType = 
  | 'RESULT_1X2' 
  | 'GOALS_OVER_UNDER' 
  | 'BTTS' 
  | 'DOUBLE_CHANCE' 
  | 'DRAW_NO_BET' 
  | 'HANDICAP' 
  | 'CORNERS' 
  | 'CARDS';

export interface ScannerSettings {
  enabledCompetitions: League[];
  enabledBettingMarkets: BettingMarketType[];
  minConfidence: number;
  minDQI: number;
  minEV: number; // e.g. 2.5 for +2.5% EV
  minOdds: number;
  maxOdds: number;
  riskMode: 'CONSERVADOR' | 'BALANCEADO' | 'AGRESIVO';
  onlyRealApi: boolean;
  maxDisplayedOps?: number; // Maximum displayed opportunities (Default: 10)
  eliteMode?: boolean; // Optional Elite Mode filter (Conf >= 85%, DQI >= 80, EV >= 5%, Kelly > 0, REAL_API)
  minCompositeScore?: number; // Minimum composite score threshold (0-100) to prune weak ops
}

// ==========================================
// Phase 6: Historical Backtesting & Calibration Types
// ==========================================

export interface ActualMatchResult {
  homeScore: number;
  awayScore: number;
  totalGoals: number;
  totalCorners: number;
  totalCards: number;
  btts: boolean;
}

export interface HistoricalMatchRecord {
  id: string;
  league: League;
  date: string;
  homeTeam: string;
  awayTeam: string;
  fixture: MatchFixture; // Pre-kickoff state
  actualResult: ActualMatchResult;
}

export interface BacktestPredictionResult {
  fixtureId: string;
  league: League;
  date: string;
  homeTeam: string;
  awayTeam: string;
  recommendedMarket: string;
  category: MarketCategory;
  modelProbability: number;
  bookmakerOdds: number;
  fairOdds: number;
  expectedValue: number;
  confidence: number;
  dqi: number;
  eliteScore: number;
  kellyStake: string;
  finalDecision: 'APPROVED' | 'REJECTED';
  rejectionReason?: string;
  actualResultScore: string;
  predictionCorrect: boolean;
  profitUnits: number;
  roi: number;
}

export interface MarketBacktestStats {
  category: MarketCategory;
  categoryLabel: string;
  totalEvaluated: number;
  totalApproved: number;
  wins: number;
  losses: number;
  hitRate: number;
  profitUnits: number;
  roi: number;
  avgEV: number;
  avgConfidence: number;
  avgDQI: number;
  avgEliteScore: number;
  recalibrationRequired: boolean;
}

export interface LeagueBacktestStats {
  league: League;
  totalEvaluated: number;
  totalApproved: number;
  wins: number;
  losses: number;
  hitRate: number;
  profitUnits: number;
  roi: number;
  yieldPercentage: number;
}

export interface CalibrationBucket {
  rangeLabel: string;
  predictedProbAvg: number;
  actualHitRate: number;
  count: number;
  bias: number;
}

export interface CalibrationReport {
  timestamp: string;
  matchesReplayed: number;
  totalEvaluatedMarkets: number;
  approvedBetsCount: number;
  winningBetsCount: number;
  losingBetsCount: number;
  overallHitRate: number;
  overallROI: number;
  overallYield: number;
  totalProfitUnits: number;
  bestMarketsByROI: MarketBacktestStats[];
  worstMarketsByROI: MarketBacktestStats[];
  strongestLeagues: LeagueBacktestStats[];
  underperformingLeagues: LeagueBacktestStats[];
  confidenceCalibration: CalibrationBucket[];
  dqiCalibration: CalibrationBucket[];
  eliteScoreCalibration: CalibrationBucket[];
  evProfitableValidation: {
    positiveEVBetsCount: number;
    positiveEVROI: number;
    evProfitable: boolean;
    flaggedMarkets: string[];
  };
  recommendations: {
    marketsToStrengthen: string[];
    marketsToWeaken: string[];
    leaguesRequiringRecalibration: string[];
    probabilityBiasesDetected: string[];
    confidenceBiasesDetected: string[];
    falsePositiveRate: number;
    falseNegativeRate: number;
  };
  allPredictions: BacktestPredictionResult[];
}

// PHASE 7: EXPLAINABLE INTELLIGENCE ENGINE TYPES
export type UncertaintySeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type OpportunityRarityCategory = 'COMMON' | 'GOOD' | 'STRONG' | 'RARE' | 'ELITE';

export interface PositiveFactorRanking {
  factorName: string;
  weight: number; // 1 - 10
  contributionPercent: number; // e.g. 28.5
  explanation: string;
}

export interface NegativeFactorRanking {
  factorName: string;
  severity: UncertaintySeverity;
  impactScore: number; // 1 - 10
  explanation: string;
}

export interface EvaluatedMarketComparisonItem {
  marketId: string;
  marketName: string;
  category: MarketCategory;
  confidenceScore: number;
  expectedValue: number;
  dqiScore: number;
  eliteScore: number;
  rank: number;
  status: 'APPROVED' | 'REJECTED' | 'COLLAPSED';
  rejectionReason?: string;
}

export interface PipelineStepStatus {
  stepId: string;
  stepName: string;
  status: 'PASSED' | 'WARNING' | 'FAILED' | 'SKIPPED';
  detail: string;
  timestamp: string;
}

export interface DecisionTransparencyQA {
  whyThisMarket: string;
  whyNow: string;
  whyNotAnotherMarket: string;
  whatWouldInvalidate: string;
  whatMissingDataCouldChange: string;
}

export interface OpportunityRarityAnalysis {
  rarityCategory: OpportunityRarityCategory;
  percentileRank: number; // e.g. 93.5 -> stronger than 93.5%
  historicalRoiProfile: number; // e.g. 11.4 -> +11.4%
  rarityLabel: string;
  explanationText: string;
}

export interface ExplainableDecisionReport {
  opportunityId: string;
  matchId: string;
  selectedMarketName: string;
  category: MarketCategory;
  executiveSummary: string;
  selectionJustification: string;
  competingRejectionSummary: string;
  topMathematicalFactors: string[];
  positiveFactors: PositiveFactorRanking[];
  negativeFactors: NegativeFactorRanking[];
  marketComparisonMatrix: EvaluatedMarketComparisonItem[];
  rarityAnalysis: OpportunityRarityAnalysis;
  reasoningPipeline: PipelineStepStatus[];
  transparencyQA: DecisionTransparencyQA;
}

// PHASE 9: QUANTITATIVE NO BET INTELLIGENCE ENGINE TYPES

export type MatchVolatilityCategory = 'LOW' | 'MEDIUM' | 'HIGH' | 'EXTREME';
export type DailySlateQuality = 'EXCELLENT' | 'NORMAL' | 'WEAK' | 'AVOID_TODAY';

export interface MatchRiskPenalty {
  factorCode: string;
  factorName: string;
  penaltyPoints: number;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
}

export interface ContradictionAlert {
  id: string;
  marketA: string;
  marketB: string;
  description: string;
  impactPenalty: number;
}

export interface MatchVolatilityDetails {
  mviScore: number; // 0 to 100
  category: MatchVolatilityCategory;
  goalVariance: number;
  cornerVariance: number;
  cardVariance: number;
  historicalVariance: number;
  marketDisagreementScore: number;
  probabilityDispersion: number;
  explanation: string;
}

export interface OpportunityDensityAnalysis {
  densityScore: number; // 0 to 100
  marketAgreementCount: number;
  totalMarketsEvaluated: number;
  agreeingMarkets: string[];
  disagreeingMarkets: string[];
  densityClassification: 'HIGH_CONVERGENCE' | 'MODERATE_ALIGNMENT' | 'HIGH_DISPERSION';
  impactMultiplier: number;
}

export interface NoBetMatchEvaluation {
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  league: string;
  noBetScore: number; // 0 to 100
  isMatchApprovedForBetting: boolean;
  capitalPreservationTriggered: boolean;
  volatilityDetails: MatchVolatilityDetails;
  opportunityDensity: OpportunityDensityAnalysis;
  riskPenalties: MatchRiskPenalty[];
  contradictions: ContradictionAlert[];
  topRejectionReasonsRanked: string[];
  summaryExplanation: string;
}

export interface DailySlateQualityReport {
  date: string;
  totalMatchesEvaluated: number;
  approvedMatchesCount: number;
  noBetMatchesCount: number;
  averageNoBetScore: number;
  slateQuality: DailySlateQuality;
  capitalPreservationRecommendation: string;
  topApprovedOpportunities: string[];
  rejectionBreakdownCount: Record<string, number>;
}

export interface NoBetBacktestComparison {
  baselineMetrics: {
    totalBets: number;
    wins: number;
    hitRate: number;
    roi: number;
    yield: number;
    avgOdds: number;
    maxDrawdown: number;
    maxLosingStreak: number;
  };
  noBetFilterMetrics: {
    totalBets: number;
    wins: number;
    hitRate: number;
    roi: number;
    yield: number;
    avgOdds: number;
    maxDrawdown: number;
    maxLosingStreak: number;
  };
  comparisonSummary: {
    betsAvoided: number;
    hitRateIncrease: number;
    roiIncrease: number;
    drawdownReduction: number;
    streakReduction: number;
    conclusion: string;
  };
}


export interface LearningSample {
  id: string;
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  league: string;
  market: string;
  eliteScore: number;
  confidence: number;
  dqi: number;
  expectedValue: number;
  kelly: number;
  odds: number;
  modelProbability: number;
  bookmakerProbability: number;
  finalResult: 'WIN' | 'LOSS' | 'PUSH';
  predictionCorrect: boolean;
  roi: number;
  profitLoss: number;
  date: string;
  weekday: string;
  seasonStage: 'EARLY' | 'MID' | 'LATE';
}

export interface LeagueCalibrationProfile {
  league: string;
  totalSamples: number;
  wins: number;
  losses: number;
  hitRate: number;
  expectedHitRate: number;
  roi: number;
  confidenceMultiplier: number;
  evMultiplier: number;
  dqiSensitivityWeight: number;
  lastRecalibratedAt: string;
  calibrationStatus: 'CALIBRATED' | 'DRIFT_DETECTED' | 'INSUFFICIENT_DATA';
}

export interface MarketCalibrationProfile {
  market: string;
  totalSamples: number;
  wins: number;
  losses: number;
  hitRate: number;
  expectedHitRate: number;
  roi: number;
  confidenceMultiplier: number;
  evMultiplier: number;
  calibrationStatus: 'OPTIMAL' | 'OVERESTIMATED' | 'UNDERESTIMATED';
  lastRecalibratedAt: string;
}

export interface CalibrationBucketStat {
  bucketName: string;
  minProb: number;
  maxProb: number;
  totalSamples: number;
  avgPredictedProbability: number;
  observedHitRate: number;
  bias: number;
  calibrationMultiplier: number;
}

export interface DriftDetectionResult {
  isDriftDetected: boolean;
  driftSeverity: 'NONE' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  recentHitRate: number;
  historicalBaselineHitRate: number;
  recentRoi: number;
  historicalRoi: number;
  performanceDelta: number;
  affectedLeagues: string[];
  affectedMarkets: string[];
  appliedDampeningFactor: number;
  explanation: string;
}

export interface ExplainableAdjustmentLog {
  id: string;
  timestamp: string;
  targetType: 'LEAGUE' | 'MARKET' | 'CONFIDENCE_BUCKET' | 'DRIFT_SAFETY';
  targetName: string;
  previousMultiplier: number;
  newMultiplier: number;
  deltaPercent: number;
  historicalHitRate: number;
  expectedHitRate: number;
  sampleSize: number;
  reason: string;
}

export interface DimensionBreakdownItem {
  dimensionName: string;
  category: string;
  sampleCount: number;
  wins: number;
  losses: number;
  hitRate: number;
  expectedHitRate: number;
  bias: number;
  avgRoi: number;
}

export interface AdaptiveModelCalibrationReport {
  timestamp: string;
  totalLearningSamples: number;
  overallHitRate: number;
  overallRoi: number;
  overallCalibrationError: number;
  leagueProfiles: LeagueCalibrationProfile[];
  marketProfiles: MarketCalibrationProfile[];
  confidenceBuckets: CalibrationBucketStat[];
  driftResult: DriftDetectionResult;
  adjustmentLogs: ExplainableAdjustmentLog[];
  dimensionBreakdown: DimensionBreakdownItem[];
  safetyLimitsEnforced: boolean;
  maxCycleAdjustmentAllowed: number;
}

// ==========================================
// Phase 10: Fixture Ingestion Audit & Pipeline Trace Types
// ==========================================

export interface DiscardedMatchInfo {
  matchName: string;
  league: string;
  stage: 'COMPETITION_FILTER' | 'STATUS_FILTER' | 'DATE_FILTER' | 'DUPLICATE_FILTER' | 'SCANNER_FILTER';
  reason: string;
}

export interface PipelineTraceStep {
  providerId: string;
  providerName: string;
  requestUrl?: string;
  httpStatus: number | null;
  rawReceivedCount: number;
  parsedCount: number;
  competitionFilterPassed: number;
  competitionFilterRejected: number;
  statusFilterPassed: number;
  statusFilterRejected: number;
  dateFilterPassed: number;
  dateFilterRejected: number;
  finalAcceptedCount: number;
  discardedMatches: DiscardedMatchInfo[];
}

export interface IngestionAuditReport {
  timestamp: string;
  totalFixturesFetched: number;
  totalFixturesAccepted: number;
  totalFixturesRejected: number;
  activeProviderChain: string[];
  pipelineSteps: PipelineTraceStep[];
  cacheStatus: {
    cachedMatchesCount: number;
    cacheAgeMinutes: number;
    isCacheValid: boolean;
  };
  capitalPreservationActive: boolean;
}


