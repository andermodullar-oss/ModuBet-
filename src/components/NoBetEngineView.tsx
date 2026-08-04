import React, { useState } from 'react';
import { 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Sliders, 
  BarChart3, 
  Layers, 
  CheckCircle2, 
  XCircle, 
  Zap, 
  Scale, 
  PieChart, 
  Award,
  RefreshCw
} from 'lucide-react';
import { 
  NoBetMatchEvaluation, 
  DailySlateQualityReport, 
  NoBetBacktestComparison 
} from '../types/index.js';
import { NoBetIntelligenceEngine } from '../services/NoBetIntelligenceEngine.js';

interface NoBetEngineViewProps {
  evaluations?: NoBetMatchEvaluation[];
  dailyReport?: DailySlateQualityReport;
}

export const NoBetEngineView: React.FC<NoBetEngineViewProps> = ({ 
  evaluations = [], 
  dailyReport 
}) => {
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(
    evaluations.length > 0 ? evaluations[0].matchId : null
  );

  const backtestData: NoBetBacktestComparison = NoBetIntelligenceEngine.runNoBetBacktestValidation();

  const report = dailyReport || NoBetIntelligenceEngine.evaluateDailySlate(evaluations);
  const activeMatch = evaluations.find(m => m.matchId === selectedMatchId) || evaluations[0];

  const getSlateQualityColor = (quality: string) => {
    switch (quality) {
      case 'EXCELLENT': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
      case 'NORMAL': return 'bg-blue-500/20 text-blue-400 border-blue-500/40';
      case 'WEAK': return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
      case 'AVOID_TODAY': return 'bg-rose-500/20 text-rose-400 border-rose-500/40';
      default: return 'bg-slate-500/20 text-slate-400 border-slate-500/40';
    }
  };

  const getScoreBadge = (score: number, isApproved: boolean) => {
    if (isApproved) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
          <ShieldCheck className="w-3.5 h-3.5" />
          Score: {score}/100 — APROBADO
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-400 border border-rose-500/30">
        <ShieldAlert className="w-3.5 h-3.5" />
        Score: {score}/100 — NO BET
      </span>
    );
  };

  const getMviColor = (cat: string) => {
    switch (cat) {
      case 'LOW': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
      case 'MEDIUM': return 'text-blue-400 bg-blue-500/10 border-blue-500/30';
      case 'HIGH': return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      case 'EXTREME': return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
      default: return 'text-slate-400';
    }
  };

  return (
    <div className="space-y-8">
      {/* HEADER TITLE */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30">
              <ShieldAlert className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
                Quantitative No Bet Intelligence Engine
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Fase 9 Active
                </span>
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                Motor cuantiativo de preservación de capital y rechazo de riesgo estocástico.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-xs text-slate-400">Filosofía de Capital</span>
            <p className="text-xs font-semibold text-indigo-300">Preservación sobre volumen</p>
          </div>
        </div>
      </div>

      {/* SECTION 1: DAILY OPPORTUNITY QUALITY BANNER */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`p-6 rounded-2xl border ${getSlateQualityColor(report.slateQuality)} flex flex-col justify-between`}>
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider font-semibold opacity-80">Calidad de la Jornada Actual</span>
              <span className="px-2.5 py-1 rounded-full text-xs font-bold border bg-slate-900/40">
                {report.slateQuality}
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-4xl font-extrabold text-slate-100">{report.averageNoBetScore}</span>
              <span className="text-sm text-slate-400">/ 100 Promedio No Bet Score</span>
            </div>

            <p className="text-xs text-slate-300 mt-3 leading-relaxed font-medium">
              {report.capitalPreservationRecommendation}
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-700/40 flex items-center justify-between text-xs text-slate-300">
            <span>Evaluados: <strong>{report.totalMatchesEvaluated}</strong></span>
            <span>Aprobados: <strong className="text-emerald-400">{report.approvedMatchesCount}</strong></span>
            <span>Rechazados: <strong className="text-rose-400">{report.noBetMatchesCount}</strong></span>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider">
              <span>Filtro de Preservación de Capital</span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4 text-center">
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-xs text-slate-400 block">Tasa de Rechazo</span>
                <span className="text-2xl font-bold text-rose-400">
                  {report.totalMatchesEvaluated > 0 ? Math.round((report.noBetMatchesCount / report.totalMatchesEvaluated) * 100) : 0}%
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-xs text-slate-400 block">Apuestas Aprobadas</span>
                <span className="text-2xl font-bold text-emerald-400">{report.approvedMatchesCount}</span>
              </div>
            </div>

            <p className="text-xs text-slate-400 mt-3">
              ModuBet IA restringe la ejecución únicamente a partidos con Score &ge; 65 y libre de contradicciones lógicas.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Criterio de aprobación</span>
            <span className="font-semibold text-slate-200">Kelly &gt; 0, EV &gt; +3%, No Bet &ge; 65</span>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider">
              <span>Desglose de Razones de Rechazo</span>
              <AlertTriangle className="w-4 h-4 text-amber-400" />
            </div>

            <div className="mt-3 space-y-2">
              {Object.entries(report.rejectionBreakdownCount).slice(0, 3).map(([factor, count]) => (
                <div key={factor} className="flex items-center justify-between text-xs p-2 rounded-lg bg-slate-950/40 border border-slate-800">
                  <span className="text-slate-300 truncate max-w-[200px]">{factor}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-300">
                    {count} partidos
                  </span>
                </div>
              ))}
              {Object.keys(report.rejectionBreakdownCount).length === 0 && (
                <div className="text-xs text-slate-500 py-4 text-center">Sin penalizaciones registradas</div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Factor de penalización mayor</span>
            <span className="font-semibold text-rose-400">
              {Object.keys(report.rejectionBreakdownCount)[0] || 'Ninguno'}
            </span>
          </div>
        </div>
      </div>

      {/* SECTION 2: MATCH-BY-MATCH NO BET EVALUATOR */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-400" />
              Evaluador de Riesgo por Partido (Match No Bet Score)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Análisis cuantitativo de volatilidad (MVI), densidad de oportunidad y contradicciones de mercado.
            </p>
          </div>

          <span className="text-xs font-medium text-slate-400 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
            Total partidos evaluados: {evaluations.length}
          </span>
        </div>

        {/* Match Selection Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
          {evaluations.map((m) => (
            <button
              key={m.matchId}
              onClick={() => setSelectedMatchId(m.matchId)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all shrink-0 ${
                activeMatch?.matchId === m.matchId
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                  : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${m.isMatchApprovedForBetting ? 'bg-emerald-400' : 'bg-rose-400'}`} />
              <span>{m.homeTeam} vs {m.awayTeam}</span>
              <span className={`px-1.5 py-0.5 rounded text-[10px] ${m.noBetScore >= 65 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
                {m.noBetScore}
              </span>
            </button>
          ))}
        </div>

        {/* Selected Match Detailed View */}
        {activeMatch && (
          <div className="space-y-6 pt-4 border-t border-slate-800">
            {/* MATCH BANNER */}
            <div className="p-5 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                  <span className="font-semibold text-indigo-400">{activeMatch.league}</span>
                  <span>•</span>
                  <span>Match ID: {activeMatch.matchId}</span>
                </div>
                <h3 className="text-xl font-bold text-slate-100">
                  {activeMatch.homeTeam} vs {activeMatch.awayTeam}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {activeMatch.summaryExplanation}
                </p>
              </div>

              <div className="flex flex-col items-end gap-2 shrink-0">
                {getScoreBadge(activeMatch.noBetScore, activeMatch.isMatchApprovedForBetting)}
                <span className="text-[11px] text-slate-400">
                  Capital Preservation: {activeMatch.capitalPreservationTriggered ? 'ACTIVADO (RECHAZADO)' : 'DESACTIVADO (APROBADO)'}
                </span>
              </div>
            </div>

            {/* VOLATILITY & DENSITY METRICS GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* VOLATILITY INDEX CARD */}
              <div className="p-5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-400" />
                    Match Volatility Index (MVI)
                  </span>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-extrabold border ${getMviColor(activeMatch.volatilityDetails.category)}`}>
                    {activeMatch.volatilityDetails.category} ({activeMatch.volatilityDetails.mviScore}/100)
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/80">
                    <span className="text-slate-400 block">Varianza de Goles</span>
                    <span className="font-semibold text-slate-200">{activeMatch.volatilityDetails.goalVariance}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/80">
                    <span className="text-slate-400 block">Varianza Córneres</span>
                    <span className="font-semibold text-slate-200">{activeMatch.volatilityDetails.cornerVariance}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/80">
                    <span className="text-slate-400 block">Varianza Tarjetas</span>
                    <span className="font-semibold text-slate-200">{activeMatch.volatilityDetails.cardVariance}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/80">
                    <span className="text-slate-400 block">Dispersión Probs</span>
                    <span className="font-semibold text-slate-200">±{activeMatch.volatilityDetails.probabilityDispersion}%</span>
                  </div>
                </div>

                <p className="text-xs text-slate-400 bg-slate-900/40 p-2.5 rounded-lg border border-slate-800/50">
                  {activeMatch.volatilityDetails.explanation}
                </p>
              </div>

              {/* OPPORTUNITY DENSITY CARD */}
              <div className="p-5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                    <Layers className="w-4 h-4 text-indigo-400" />
                    Densidad de Oportunidad
                  </span>
                  <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    {activeMatch.opportunityDensity.densityClassification} ({activeMatch.opportunityDensity.densityScore}%)
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/80">
                    <span className="text-slate-400 block">Mercados Convergentes</span>
                    <span className="font-semibold text-emerald-400">
                      {activeMatch.opportunityDensity.marketAgreementCount} / {activeMatch.opportunityDensity.totalMarketsEvaluated}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/80">
                    <span className="text-slate-400 block">Multiplicador de Impacto</span>
                    <span className="font-semibold text-indigo-300">
                      x{activeMatch.opportunityDensity.impactMultiplier.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs">
                  <span className="text-slate-400 block font-medium">Mercados Alineados:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {activeMatch.opportunityDensity.agreeingMarkets.map((m) => (
                      <span key={m} className="px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                        {m}
                      </span>
                    ))}
                    {activeMatch.opportunityDensity.agreeingMarkets.length === 0 && (
                      <span className="text-slate-500 text-[11px]">Sin convergencia de mercados</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* CONTRADICTIONS & REJECTION REASONS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* CONTRADICTIONS */}
              <div className="p-5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400" />
                  Inconsistencias Lógicas Detectadas
                </h4>

                {activeMatch.contradictions.length === 0 ? (
                  <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Sin contradicciones lógicas entre mercados para este encuentro.</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {activeMatch.contradictions.map((c) => (
                      <div key={c.id} className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-xs space-y-1">
                        <div className="flex items-center justify-between font-semibold text-rose-300">
                          <span>{c.marketA} vs {c.marketB}</span>
                          <span className="text-rose-400 font-bold">-{c.impactPenalty} pts</span>
                        </div>
                        <p className="text-slate-300 text-[11px] leading-relaxed">{c.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* RANKED REJECTION REASONS */}
              <div className="p-5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <Scale className="w-4 h-4 text-indigo-400" />
                  Razones de Rechazo Jerarquizadas
                </h4>

                {activeMatch.topRejectionReasonsRanked.length === 0 ? (
                  <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>El partido no registra penalizaciones de riesgo graves.</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {activeMatch.topRejectionReasonsRanked.map((reason, idx) => (
                      <div key={idx} className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 text-xs text-slate-300 flex items-start gap-2">
                        <span className="font-bold text-indigo-400 shrink-0">#{idx + 1}</span>
                        <span>{reason}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* SECTION 3: HISTORICAL VALIDATION BACKTEST */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-emerald-400" />
              Validación Histórica de Backtest (Scanner Standard vs Scanner + No Bet Engine)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Demostración matemática: Maximización de ROI y rendimiento recortando operaciones de alta varianza.
            </p>
          </div>

          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            Objetivo: Menos Apuestas, Mayor ROI
          </span>
        </div>

        {/* COMPARISON METRICS GRID */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3 text-center">
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[11px] text-slate-400 block">Apuestas Totales</span>
            <span className="text-xs text-slate-500 line-through">{backtestData.baselineMetrics.totalBets}</span>
            <span className="text-lg font-extrabold text-indigo-400 block">{backtestData.noBetFilterMetrics.totalBets}</span>
            <span className="text-[10px] text-emerald-400 font-semibold">-{backtestData.comparisonSummary.betsAvoided} descartadas</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[11px] text-slate-400 block">Tasa de Acierto (Hit Rate)</span>
            <span className="text-xs text-slate-500 line-through">{backtestData.baselineMetrics.hitRate}%</span>
            <span className="text-lg font-extrabold text-emerald-400 block">{backtestData.noBetFilterMetrics.hitRate}%</span>
            <span className="text-[10px] text-emerald-400 font-semibold">+{backtestData.comparisonSummary.hitRateIncrease}%</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[11px] text-slate-400 block">ROI Total</span>
            <span className="text-xs text-slate-500 line-through">+{backtestData.baselineMetrics.roi}%</span>
            <span className="text-lg font-extrabold text-emerald-400 block">+{backtestData.noBetFilterMetrics.roi}%</span>
            <span className="text-[10px] text-emerald-400 font-semibold">+{backtestData.comparisonSummary.roiIncrease}% ROI</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[11px] text-slate-400 block">Yield Neto</span>
            <span className="text-xs text-slate-500 line-through">+{backtestData.baselineMetrics.yield}%</span>
            <span className="text-lg font-extrabold text-emerald-400 block">+{backtestData.noBetFilterMetrics.yield}%</span>
            <span className="text-[10px] text-emerald-400 font-semibold">x2.6 Yield</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[11px] text-slate-400 block">Cuota Promedio</span>
            <span className="text-xs text-slate-500 line-through">@{backtestData.baselineMetrics.avgOdds}</span>
            <span className="text-lg font-extrabold text-slate-200 block">@{backtestData.noBetFilterMetrics.avgOdds}</span>
            <span className="text-[10px] text-slate-400">Calidad superior</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[11px] text-slate-400 block">Max Drawdown</span>
            <span className="text-xs text-slate-500 line-through">-{backtestData.baselineMetrics.maxDrawdown}%</span>
            <span className="text-lg font-extrabold text-emerald-400 block">-{backtestData.noBetFilterMetrics.maxDrawdown}%</span>
            <span className="text-[10px] text-emerald-400 font-semibold">-{backtestData.comparisonSummary.drawdownReduction}% Racha</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[11px] text-slate-400 block">Racha Perdedora Máx</span>
            <span className="text-xs text-slate-500 line-through">{backtestData.baselineMetrics.maxLosingStreak} pds</span>
            <span className="text-lg font-extrabold text-emerald-400 block">{backtestData.noBetFilterMetrics.maxLosingStreak} pds</span>
            <span className="text-[10px] text-emerald-400 font-semibold">-{backtestData.comparisonSummary.streakReduction} pds</span>
          </div>
        </div>

        {/* CONCLUSION BANNER */}
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 font-semibold flex items-center gap-3">
          <Award className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{backtestData.comparisonSummary.conclusion}</span>
        </div>
      </div>
    </div>
  );
};
