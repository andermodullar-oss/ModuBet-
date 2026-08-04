import { IMarketEngine, MarketEvaluationContext } from './IMarketEngine.js';
import { MatchFixture, MarketConfidence, MatchPerformanceAnalysis, BettingMarketType } from '../../types/index.js';
import { QuantitativeValueEngine } from '../AnalysisEngine.js';

export class CornersMarketEngine implements IMarketEngine {
  public marketType: BettingMarketType = 'CORNERS';
  public category = 'CORNERES' as const;
  public name = 'Motor de Córneres Totales';

  public collectData(match: MatchFixture, perf?: MatchPerformanceAnalysis): Record<string, any> {
    const home = match.homeTeam;
    const away = match.awayTeam;
    const homeCornersExp = home.avgCorners || (3.2 + (home.xGFor || 1.3) * 1.1 + (home.avgShotsOnTarget || 4.2) * 0.25);
    const awayCornersExp = away.avgCorners || (2.8 + (away.xGFor || 1.0) * 1.0 + (away.avgShotsOnTarget || 3.8) * 0.25);

    return {
      homeAvgCorners: parseFloat(homeCornersExp.toFixed(1)),
      awayAvgCorners: parseFloat(awayCornersExp.toFixed(1)),
      combinedCorners: parseFloat((homeCornersExp + awayCornersExp).toFixed(1)),
      cornersOdds: match.odds.cornersOver85
    };
  }

  public evaluate(context: MarketEvaluationContext): MarketConfidence[] {
    const { match, perf, dqi, xgModel } = context;
    const home = match.homeTeam;
    const away = match.awayTeam;

    // Calculate match-specific corner projections dynamically
    const homeCornersExp = home.avgCorners || (3.2 + (home.xGFor || 1.3) * 1.1 + (home.avgShotsOnTarget || 4.2) * 0.25);
    const awayCornersExp = away.avgCorners || (2.8 + (away.xGFor || 1.0) * 1.0 + (away.avgShotsOnTarget || 3.8) * 0.25);
    const totalExpectedCorners = homeCornersExp + awayCornersExp;

    // Derive Over 8.5 Corners probability from Poisson cumulative distribution
    // Lambda = totalExpectedCorners
    let probUnder85 = 0;
    let lambda = Math.max(5.0, Math.min(15.0, totalExpectedCorners));
    let fact = 1;
    for (let k = 0; k <= 8; k++) {
      if (k > 1) fact *= k;
      probUnder85 += (Math.pow(lambda, k) * Math.exp(-lambda)) / fact;
    }

    const cornersProb = Math.min(92, Math.max(35, Math.round((1 - probUnder85) * 100)));
    const cornersOdds = match.odds.cornersOver85 || parseFloat((1.55 + (100 - cornersProb) * 0.008).toFixed(2));

    const marketCorners = QuantitativeValueEngine.evaluateMarketValue(
      'CORNERES',
      'Over 8.5 Córneres Totales',
      cornersProb,
      cornersOdds,
      match,
      perf,
      dqi,
      'corners_over85',
      xgModel
    );

    return [marketCorners];
  }
}
