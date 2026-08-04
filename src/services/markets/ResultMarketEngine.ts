import { IMarketEngine, MarketEvaluationContext } from './IMarketEngine.js';
import { MatchFixture, MarketConfidence, MatchPerformanceAnalysis, BettingMarketType } from '../../types/index.js';
import { QuantitativeValueEngine } from '../AnalysisEngine.js';

export class ResultMarketEngine implements IMarketEngine {
  public marketType: BettingMarketType = 'RESULT_1X2';
  public category = 'RESULTADO' as const;
  public name = 'Motor de Resultado Final (1X2)';

  public collectData(match: MatchFixture, perf?: MatchPerformanceAnalysis): Record<string, any> {
    const home = match.homeTeam;
    const away = match.awayTeam;
    return {
      homeName: home.name,
      awayName: away.name,
      homeWinOdds: match.odds.homeWin,
      drawOdds: match.odds.draw,
      awayWinOdds: match.odds.awayWin,
      recentFormHome: home.recentForm,
      recentFormAway: away.recentForm,
      xGHome: home.xGFor,
      xGAway: away.xGFor
    };
  }

  public evaluate(context: MarketEvaluationContext): MarketConfidence[] {
    const { match, perf, dqi, xgModel } = context;
    const home = match.homeTeam;
    const away = match.awayTeam;
    const probs = xgModel.probabilities;

    const marketHomeWin = QuantitativeValueEngine.evaluateMarketValue(
      'RESULTADO',
      `Victoria Directa: ${home.name}`,
      probs.homeWin,
      match.odds.homeWin,
      match,
      perf,
      dqi,
      'home_win',
      xgModel
    );

    const marketDraw = QuantitativeValueEngine.evaluateMarketValue(
      'RESULTADO',
      'Empate Directo (X)',
      probs.draw,
      match.odds.draw,
      match,
      perf,
      dqi,
      'draw',
      xgModel
    );

    const marketAwayWin = QuantitativeValueEngine.evaluateMarketValue(
      'RESULTADO',
      `Victoria Directa: ${away.name}`,
      probs.awayWin,
      match.odds.awayWin,
      match,
      perf,
      dqi,
      'away_win',
      xgModel
    );

    return [marketHomeWin, marketDraw, marketAwayWin];
  }
}
