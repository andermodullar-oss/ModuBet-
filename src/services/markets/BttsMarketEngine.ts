import { IMarketEngine, MarketEvaluationContext } from './IMarketEngine.js';
import { MatchFixture, MarketConfidence, MatchPerformanceAnalysis, BettingMarketType } from '../../types/index.js';
import { QuantitativeValueEngine } from '../AnalysisEngine.js';

export class BttsMarketEngine implements IMarketEngine {
  public marketType: BettingMarketType = 'BTTS';
  public category = 'AMBOS_MARCAN' as const;
  public name = 'Motor de Ambos Equipos Anotan (BTTS)';

  public collectData(match: MatchFixture, perf?: MatchPerformanceAnalysis): Record<string, any> {
    const home = match.homeTeam;
    const away = match.awayTeam;
    return {
      homeCleanSheetRate: home.cleanSheetRate,
      awayCleanSheetRate: away.cleanSheetRate,
      homeFailedToScoreRate: home.failedToScoreRate,
      awayFailedToScoreRate: away.failedToScoreRate,
      bttsYesOdds: match.odds.bttsYes,
      bttsNoOdds: match.odds.bttsNo
    };
  }

  public evaluate(context: MarketEvaluationContext): MarketConfidence[] {
    const { match, perf, dqi, xgModel } = context;
    const probs = xgModel.probabilities;

    const bttsProb = probs.bttsYes;
    const marketBtts = QuantitativeValueEngine.evaluateMarketValue(
      'AMBOS_MARCAN',
      'Ambos Equipos Anotan (BTTS Sí)',
      bttsProb,
      match.odds.bttsYes,
      match,
      perf,
      dqi,
      'btts_yes',
      xgModel
    );

    return [marketBtts];
  }
}
