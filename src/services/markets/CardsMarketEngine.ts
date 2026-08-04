import { IMarketEngine, MarketEvaluationContext } from './IMarketEngine.js';
import { MatchFixture, MarketConfidence, MatchPerformanceAnalysis, BettingMarketType } from '../../types/index.js';
import { QuantitativeValueEngine } from '../AnalysisEngine.js';

export class CardsMarketEngine implements IMarketEngine {
  public marketType: BettingMarketType = 'CARDS';
  public category = 'TARJETAS' as const;
  public name = 'Motor de Tarjetas Totales';

  public collectData(match: MatchFixture, perf?: MatchPerformanceAnalysis): Record<string, any> {
    const home = match.homeTeam;
    const away = match.awayTeam;
    const homeCardsExp = home.avgCards || (1.8 + (home.losses / Math.max(1, home.played)) * 0.8 + (away.xGFor || 1.1) * 0.3);
    const awayCardsExp = away.avgCards || (2.0 + (away.losses / Math.max(1, away.played)) * 0.9 + (home.xGFor || 1.4) * 0.3);

    return {
      homeAvgCards: parseFloat(homeCardsExp.toFixed(1)),
      awayAvgCards: parseFloat(awayCardsExp.toFixed(1)),
      combinedCards: parseFloat((homeCardsExp + awayCardsExp).toFixed(1)),
      cardsOdds: match.odds.cardsOver35
    };
  }

  public evaluate(context: MarketEvaluationContext): MarketConfidence[] {
    const { match, perf, dqi, xgModel } = context;
    const home = match.homeTeam;
    const away = match.awayTeam;

    // Calculate match-specific card projections dynamically
    const homeCardsExp = home.avgCards || (1.8 + (home.losses / Math.max(1, home.played)) * 0.8 + (away.xGFor || 1.1) * 0.3);
    const awayCardsExp = away.avgCards || (2.0 + (away.losses / Math.max(1, away.played)) * 0.9 + (home.xGFor || 1.4) * 0.3);
    const totalExpectedCards = homeCardsExp + awayCardsExp;

    // Derive Over 3.5 Cards probability using Poisson cumulative distribution
    let probUnder35 = 0;
    let lambda = Math.max(2.0, Math.min(8.0, totalExpectedCards));
    let fact = 1;
    for (let k = 0; k <= 3; k++) {
      if (k > 1) fact *= k;
      probUnder35 += (Math.pow(lambda, k) * Math.exp(-lambda)) / fact;
    }

    const cardsProb = Math.min(90, Math.max(30, Math.round((1 - probUnder35) * 100)));
    const cardsOdds = match.odds.cardsOver35 || parseFloat((1.65 + (100 - cardsProb) * 0.008).toFixed(2));

    const marketCards = QuantitativeValueEngine.evaluateMarketValue(
      'TARJETAS',
      'Over 3.5 Tarjetas Totales',
      cardsProb,
      cardsOdds,
      match,
      perf,
      dqi,
      'cards_over35',
      xgModel
    );

    return [marketCards];
  }
}
