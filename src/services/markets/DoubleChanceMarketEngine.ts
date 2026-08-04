import { IMarketEngine, MarketEvaluationContext } from './IMarketEngine.js';
import { MatchFixture, MarketConfidence, MatchPerformanceAnalysis, BettingMarketType } from '../../types/index.js';
import { QuantitativeValueEngine } from '../AnalysisEngine.js';

export class DoubleChanceMarketEngine implements IMarketEngine {
  public marketType: BettingMarketType = 'DOUBLE_CHANCE';
  public category = 'RESULTADO' as const;
  public name = 'Motor de Doble Oportunidad (1X / X2 / 12)';

  public collectData(match: MatchFixture, perf?: MatchPerformanceAnalysis): Record<string, any> {
    return {
      homeWinOdds: match.odds.homeWin,
      drawOdds: match.odds.draw,
      awayWinOdds: match.odds.awayWin
    };
  }

  public evaluate(context: MarketEvaluationContext): MarketConfidence[] {
    const { match, perf, dqi, xgModel } = context;
    const home = match.homeTeam;
    const probs = xgModel.probabilities;

    const dcProb = probs.dc1X;
    const calculatedDcOdds = parseFloat((1 / ((1 / match.odds.homeWin) + (1 / match.odds.draw))).toFixed(2));
    const dcOdds = calculatedDcOdds > 1.05 ? calculatedDcOdds : 1.25;

    const marketDoubleChance = QuantitativeValueEngine.evaluateMarketValue(
      'RESULTADO',
      `Doble Oportunidad (${home.shortName || home.name} o Empate)`,
      dcProb,
      dcOdds,
      match,
      perf,
      dqi,
      'dc_1x',
      xgModel
    );

    return [marketDoubleChance];
  }
}
