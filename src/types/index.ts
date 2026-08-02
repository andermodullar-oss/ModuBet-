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
  ratingLabel: 'EXCELENTE' | 'BUENO' | 'ACEPTABLE' | 'LIMITADO' | 'CRÍTICO';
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

export interface MarketConfidence {
  id: string;
  category: 'RESULTADO' | 'GOLES' | 'AMBOS_MARCAN' | 'EQUIPO_GOLES' | 'CORNERES' | 'TARJETAS' | 'HANDICAP';
  marketName: string;
  confidenceScore: number; // 0 - 100
  starRating: number; // 1 to 5 stars
  odds: number; // Bookmaker Odds
  fairOdds: number; // Fair Odds = 1 / Probability
  valueEdge: number; // (Bookmaker Odds / Fair Odds - 1) * 100
  riskTier: 'ULTRA_SEGURO' | 'RIESGO_CONTROLADO' | 'RIESGO_BAJO' | 'RIESGO_MEDIO' | 'RIESGO_ALTO';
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

