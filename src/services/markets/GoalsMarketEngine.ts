import { IMarketEngine, MarketEvaluationContext } from './IMarketEngine.js';
import { MatchFixture, MarketConfidence, MatchPerformanceAnalysis, BettingMarketType } from '../../types/index.js';
import { QuantitativeValueEngine } from '../AnalysisEngine.js';

export class GoalsMarketEngine implements IMarketEngine {
  public marketType: BettingMarketType = 'GOALS_OVER_UNDER';
  public category = 'GOLES' as const;
  public name = 'Motor de Líneas de Goles (Over/Under)';

  public collectData(match: MatchFixture, perf?: MatchPerformanceAnalysis): Record<string, any> {
    const home = match.homeTeam;
    const away = match.awayTeam;
    return {
      combinedXG: home.xGFor + away.xGFor,
      over25Odds: match.odds.over25,
      under25Odds: match.odds.under25,
      over15Odds: match.odds.over15,
      homeGoalsAvg: (home.goalsFor / Math.max(1, home.played)),
      awayGoalsAvg: (away.goalsFor / Math.max(1, away.played))
    };
  }

  public evaluate(context: MarketEvaluationContext): MarketConfidence[] {
    const { match, perf, dqi, xgModel } = context;
    const probs = xgModel.probabilities;

    const over15Prob = probs.over15;
    const over15Odds = match.odds.over15 || parseFloat((1.18 + (100 - over15Prob) * 0.005).toFixed(2));
    const marketOver15 = QuantitativeValueEngine.evaluateMarketValue(
      'GOLES',
      'Over 1.5 Goles Totales',
      over15Prob,
      over15Odds,
      match,
      perf,
      dqi,
      'over15',
      xgModel
    );

    const over25Prob = probs.over25;
    const marketOver25 = QuantitativeValueEngine.evaluateMarketValue(
      'GOLES',
      'Over 2.5 Goles Totales',
      over25Prob,
      match.odds.over25,
      match,
      perf,
      dqi,
      'over25',
      xgModel
    );

    const under25Prob = probs.under25;
    const marketUnder25 = QuantitativeValueEngine.evaluateMarketValue(
      'GOLES',
      'Under 2.5 Goles Totales',
      under25Prob,
      match.odds.under25,
      match,
      perf,
      dqi,
      'under25',
      xgModel
    );

    return [marketOver15, marketOver25, marketUnder25];
  }
}
