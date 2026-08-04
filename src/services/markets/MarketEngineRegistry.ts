import { IMarketEngine, MarketEvaluationContext } from './IMarketEngine.js';
import { MatchFixture, MarketConfidence, MatchPerformanceAnalysis, BettingMarketType } from '../../types/index.js';
import { DataQualityEngine, ExpectedGoalsEngine } from '../AnalysisEngine.js';
import { MatchAnalysisEngine } from '../MatchAnalysisEngine.js';
import { ResultMarketEngine } from './ResultMarketEngine.js';
import { GoalsMarketEngine } from './GoalsMarketEngine.js';
import { BttsMarketEngine } from './BttsMarketEngine.js';
import { DoubleChanceMarketEngine } from './DoubleChanceMarketEngine.js';
import { DrawNoBetMarketEngine } from './DrawNoBetMarketEngine.js';
import { HandicapMarketEngine } from './HandicapMarketEngine.js';
import { CornersMarketEngine } from './CornersMarketEngine.js';
import { CardsMarketEngine } from './CardsMarketEngine.js';

export class MarketEngineRegistry {
  private static engines: Map<BettingMarketType, IMarketEngine> = new Map();
  private static isInitialized = false;

  public static initialize(): void {
    if (this.isInitialized) return;

    this.registerEngine(new ResultMarketEngine());
    this.registerEngine(new GoalsMarketEngine());
    this.registerEngine(new BttsMarketEngine());
    this.registerEngine(new DoubleChanceMarketEngine());
    this.registerEngine(new DrawNoBetMarketEngine());
    this.registerEngine(new HandicapMarketEngine());
    this.registerEngine(new CornersMarketEngine());
    this.registerEngine(new CardsMarketEngine());

    this.isInitialized = true;
  }

  public static registerEngine(engine: IMarketEngine): void {
    this.engines.set(engine.marketType, engine);
  }

  public static getEngine(marketType: BettingMarketType): IMarketEngine | undefined {
    this.initialize();
    return this.engines.get(marketType);
  }

  public static getAllEngines(): IMarketEngine[] {
    this.initialize();
    return Array.from(this.engines.values());
  }

  public static getEnabledEngines(enabledTypes?: BettingMarketType[]): IMarketEngine[] {
    this.initialize();
    if (!enabledTypes || enabledTypes.length === 0) {
      return this.getAllEngines();
    }
    return enabledTypes
      .map(type => this.engines.get(type))
      .filter((engine): engine is IMarketEngine => engine !== undefined);
  }

  /**
   * Evaluates a match fixture across all enabled Market Engines in a unified, modular fashion.
   */
  public static evaluateMatch(
    match: MatchFixture, 
    perf?: MatchPerformanceAnalysis, 
    enabledMarkets?: BettingMarketType[]
  ): MarketConfidence[] {
    this.initialize();

    const effectivePerf = perf || {
      homePerformance: MatchAnalysisEngine.analyzeTeamPerformance(match.homeTeam, true),
      awayPerformance: MatchAnalysisEngine.analyzeTeamPerformance(match.awayTeam, false),
      h2hSummary: {
        totalPlayed: (match.headToHead || []).length,
        homeWins: (match.headToHead || []).filter(r => r.homeScore > r.awayScore).length,
        draws: (match.headToHead || []).filter(r => r.homeScore === r.awayScore).length,
        awayWins: (match.headToHead || []).filter(r => r.homeScore < r.awayScore).length,
        avgTotalGoals: (match.headToHead || []).length > 0 ? parseFloat(((match.headToHead || []).reduce((acc, r) => acc + r.homeScore + r.awayScore, 0) / (match.headToHead || []).length).toFixed(2)) : 2.5,
        bttsRate: (match.headToHead || []).length > 0 ? Math.round(((match.headToHead || []).filter(r => r.homeScore > 0 && r.awayScore > 0).length / (match.headToHead || []).length) * 100) : 50
      },
      confidenceMetrics: { formWeight: 25, goalTrendWeight: 30, homeAdvantageWeight: 20, standingWeight: 15, h2hWeight: 10 }
    };

    const dqi = DataQualityEngine.calculateDQI(match);
    const xgModel = ExpectedGoalsEngine.calculate(match, effectivePerf);

    const context: MarketEvaluationContext = {
      match,
      perf: effectivePerf,
      dqi,
      xgModel
    };

    const activeEngines = this.getEnabledEngines(enabledMarkets);
    const results: MarketConfidence[] = [];

    for (const engine of activeEngines) {
      try {
        const marketResults = engine.evaluate(context);
        results.push(...marketResults);
      } catch (err) {
        console.error(`[MarketEngineRegistry] Error running ${engine.name} on match ${match.id}:`, err);
      }
    }

    return results;
  }
}
