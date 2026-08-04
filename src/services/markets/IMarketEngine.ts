import { 
  MatchFixture, 
  MarketConfidence, 
  MatchPerformanceAnalysis, 
  DataQualityIndex, 
  BettingMarketType 
} from '../../types/index.js';

export interface MarketEvaluationContext {
  match: MatchFixture;
  perf: MatchPerformanceAnalysis;
  dqi: DataQualityIndex;
  xgModel: any;
}

export interface IMarketEngine {
  marketType: BettingMarketType;
  category: 'RESULTADO' | 'GOLES' | 'AMBOS_MARCAN' | 'EQUIPO_GOLES' | 'CORNERES' | 'TARJETAS' | 'HANDICAP';
  name: string;

  /**
   * Collects data relevant specifically to this betting market.
   */
  collectData(match: MatchFixture, perf?: MatchPerformanceAnalysis): Record<string, any>;

  /**
   * Evaluates probabilities, expected value (+EV), Kelly stake, confidence score,
   * DQI validation, and returns the list of market confidence objects for this market.
   */
  evaluate(context: MarketEvaluationContext): MarketConfidence[];
}
