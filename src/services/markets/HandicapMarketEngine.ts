import { IMarketEngine, MarketEvaluationContext } from './IMarketEngine.js';
import { MatchFixture, MarketConfidence, MatchPerformanceAnalysis, BettingMarketType } from '../../types/index.js';
import { QuantitativeValueEngine } from '../AnalysisEngine.js';

export class HandicapMarketEngine implements IMarketEngine {
  public marketType: BettingMarketType = 'HANDICAP';
  public category = 'HANDICAP' as const;
  public name = 'Motor de Hándicap Asiático';

  public collectData(match: MatchFixture, perf?: MatchPerformanceAnalysis): Record<string, any> {
    const home = match.homeTeam;
    return {
      homeName: home.name,
      homeWinOdds: match.odds.homeWin,
      xgDiff: home.xGFor - match.awayTeam.xGFor
    };
  }

  public evaluate(context: MarketEvaluationContext): MarketConfidence[] {
    const { match, perf, dqi, xgModel } = context;
    const home = match.homeTeam;
    const probs = xgModel.probabilities;

    const ahProb = probs.homeWin;
    const ahOdds = match.odds.homeWin;

    const marketAsianHandicap = QuantitativeValueEngine.evaluateMarketValue(
      'HANDICAP',
      `Hándicap Asiático: ${home.shortName || home.name} -0.5`,
      ahProb,
      ahOdds,
      match,
      perf,
      dqi,
      'asian_handicap_home',
      xgModel
    );

    return [marketAsianHandicap];
  }
}
