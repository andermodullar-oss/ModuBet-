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
export type MetricOrigin = 'REAL_API_FACT' | 'CALCULATED_STAT' | 'MODEL_PROJECTED' | 'SIMULATED_FALLBACK';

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
  position: number;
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
  lineups?: {
    home: MatchLineup;
    away: MatchLineup;
  };
  dataOrigin?: DataOrigin;
  providerName?: string;
  lastUpdated?: string;
}

export interface DataSourceStatus {
  isSimulated: boolean;
  providerName: string;
  lastUpdated: string;
  apiConfigured: boolean;
  cacheHit?: boolean;
  quotaRemaining?: number;
}

export interface MarketConfidence {
  id: string;
  category: 'RESULTADO' | 'GOLES' | 'AMBOS_MARCAN' | 'EQUIPO_GOLES' | 'CORNERES' | 'TARJETAS';
  marketName: string; // e.g., "Equipo Local Marca Al Menos 1 Gol", "Over 1.5 Goles", "Doble Oportunidad 1X", "Over 8.5 Córneres"
  confidenceScore: number; // 0 - 100
  starRating: number; // 1 to 5 stars
  odds: number;
  fairOdds: number;
  valueEdge: number; // %
  riskTier: 'ULTRA_SEGURO' | 'RIESGO_BAJO' | 'RIESGO_MEDIO' | 'RIESGO_ALTO';
  aiRationale: string; // Statistical & tactical explanation
  supportingStats: string[]; // Array of key metrics backing this market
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
    homeWinProb: number; // %
    drawProb: number; // %
    awayWinProb: number; // %
    expectedGoalsHome: number;
    expectedGoalsAway: number;
    mostLikelyScores: { score: string; probability: number }[];
  };
  marketRankings: MarketConfidence[]; // Evaluated markets sorted by highest confidence
  topOpportunity: MarketConfidence | null; // #1 ranked market
  keyFactors: {
    bullet: string;
    impact: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
    origin?: MetricOrigin;
  }[];
  verdict: string;
  conservativeThreshold?: number;
  performanceAnalysis?: MatchPerformanceAnalysis;
  dataIntegrityAudit?: DataIntegrityAudit;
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
  pick: string; // Top market evaluated
  odds: number;
  confidence: number; // 0-100 or 1-10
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
  hitRate: number; // %
  yieldPercentage: number; // ROI %
  profitUnits: number; // + units
  byConfidence: {
    high: { count: number; won: number; rate: number }; // 80-100%
    medium: { count: number; won: number; rate: number }; // 60-79%
    low: { count: number; won: number; rate: number }; // <60%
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
  minConfidenceFilter: number; // 1 - 100
  conservativeMode: boolean; // Hide markets below conservative threshold
  conservativeThreshold: number; // Default e.g. 80%
  autoScanInterval: number; // minutes
  selectedLeagues: League[];
  dataProvider: 'SIMULATED_PRO' | 'FOOTBALL_DATA_API';
}
