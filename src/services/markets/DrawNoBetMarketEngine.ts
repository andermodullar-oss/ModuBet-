import { IMarketEngine, MarketEvaluationContext } from './IMarketEngine.js';
import { MatchFixture, MarketConfidence, MatchPerformanceAnalysis, BettingMarketType } from '../../types/index.js';
import { QuantitativeValueEngine } from '../AnalysisEngine.js';

export class DrawNoBetMarketEngine implements IMarketEngine {
  public marketType: BettingMarketType = 'DRAW_NO_BET';
  public category = 'RESULTADO' as const;
  public name = 'Motor de Apuesta Sin Empate (DNB)';

  public collectData(match: MatchFixture, perf?: MatchPerformanceAnalysis): Record<string, any> {
    return {
      dnbHomeOdds: match.odds.dnbHome,
      homeWinOdds: match.odds.homeWin,
      drawOdds: match.odds.draw
    };
  }

  public evaluate(context: MarketEvaluationContext): MarketConfidence[] {
    const { match, perf, dqi, xgModel } = context;
    const home = match.homeTeam;
    const probs = xgModel.probabilities;

    const dnbProb = probs.dnbHome;
    const calculatedDnbOdds = match.odds.dnbHome || parseFloat((match.odds.homeWin * (1 - 1 / match.odds.draw)).toFixed(2));
    const dnbOdds = calculatedDnbOdds > 1.05 ? calculatedDnbOdds : 1.40;

    const marketDrawNoBet = QuantitativeValueEngine.evaluateMarketValue(
      'RESULTADO',
      `Apuesta Sin Empate: ${home.name} (DNB)`,
      dnbProb,
      dnbOdds,
      match,
      perf,
      dqi,
      'dnb_home',
      xgModel
    );

    return [marketDrawNoBet];
  }
}
