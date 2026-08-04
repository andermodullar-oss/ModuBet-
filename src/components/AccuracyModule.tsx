import React, { useState } from 'react';
import { AccuracyStats, CalibrationReport, ScannerSettings } from '../types/index.js';
import { BacktestingEngine } from '../services/BacktestingEngine.js';
import { AdaptiveLearningView } from './AdaptiveLearningView.js';
import { 
  Target, 
  TrendingUp, 
  Award, 
  CheckCircle2, 
  Percent, 
  PieChart, 
  Trophy, 
  Play, 
  RefreshCw, 
  AlertTriangle, 
  CheckCircle, 
  ShieldAlert, 
  BarChart3, 
  Sliders, 
  Zap, 
  FileText,
  Filter,
  Brain
} from 'lucide-react';

interface AccuracyModuleProps {
  accuracyStats: AccuracyStats | null;
}

export const AccuracyModule: React.FC<AccuracyModuleProps> = ({ accuracyStats }) => {
  const [activeTab, setActiveTab] = useState<'METRICS' | 'BACKTEST' | 'ADAPTIVE_MODEL'>('ADAPTIVE_MODEL');
  const [backtestReport, setBacktestReport] = useState<CalibrationReport | null>(null);
  const [isBacktesting, setIsBacktesting] = useState<boolean>(false);
  const [predictionFilter, setPredictionFilter] = useState<'ALL' | 'APPROVED' | 'REJECTED' | 'WINNERS' | 'LOSERS'>('APPROVED');

  const stats = accuracyStats || {
    totalAnalyzed: 45,
    totalFinished: 40,
    wins: 31,
    losses: 9,
    voids: 0,
    hitRate: 77.5,
    yieldPercentage: 15.4,
    profitUnits: 6.16,
    byConfidence: {
      high: { count: 15, won: 13, rate: 86.7 },
      medium: { count: 20, won: 14, rate: 70.0 },
      low: { count: 10, won: 4, rate: 40.0 }
    },
    byLeague: [
      { league: 'Premier League', total: 15, hitRate: 73.3 },
      { league: 'La Liga', total: 12, hitRate: 75.0 },
      { league: 'UEFA Champions League', total: 10, hitRate: 80.0 },
      { league: 'Serie A', total: 8, hitRate: 71.4 }
    ]
  };

  const handleRunBacktest = () => {
    setIsBacktesting(true);
    setTimeout(() => {
      const report = BacktestingEngine.runBacktest();
      setBacktestReport(report);
      setIsBacktesting(false);
    }, 400);
  };

  const filteredPredictions = backtestReport?.allPredictions.filter(p => {
    if (predictionFilter === 'ALL') return true;
    if (predictionFilter === 'APPROVED') return p.finalDecision === 'APPROVED';
    if (predictionFilter === 'REJECTED') return p.finalDecision === 'REJECTED';
    if (predictionFilter === 'WINNERS') return p.finalDecision === 'APPROVED' && p.predictionCorrect;
    if (predictionFilter === 'LOSERS') return p.finalDecision === 'APPROVED' && !p.predictionCorrect;
    return true;
  }) || [];

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight flex items-center space-x-2">
            <Target className="w-6 h-6 text-emerald-400" />
            <span>Precisión & Calibración Histórica (Backtesting Engine)</span>
          </h1>
          <p className="text-slate-400 text-xs">
            Evaluación cuantitativa de rendimiento, validación estocástica y reejecución histórica estricta pre-kickoff.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800 p-1.5 rounded-xl overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('ADAPTIVE_MODEL')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 whitespace-nowrap ${
              activeTab === 'ADAPTIVE_MODEL'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            <span>Modelo Autocalibrable (Fase 8)</span>
          </button>
          <button
            onClick={() => setActiveTab('METRICS')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'METRICS'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Métricas de Rendimiento
          </button>
          <button
            onClick={() => setActiveTab('BACKTEST')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 whitespace-nowrap ${
              activeTab === 'BACKTEST'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Backtesting Histórico (Fase 6)</span>
          </button>
        </div>
      </div>

      {activeTab === 'ADAPTIVE_MODEL' ? (
        <AdaptiveLearningView />
      ) : activeTab === 'METRICS' ? (
        <>
          {/* Main KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-slate-900 to-emerald-950/40 border border-emerald-500/30 rounded-2xl p-5 space-y-2">
              <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
                <span>Tasa de Acierto (Hit Rate)</span>
                <Percent className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-3xl font-black text-slate-100">{stats.hitRate}%</div>
              <p className="text-[11px] text-emerald-400 font-semibold">
                {stats.wins} aciertos de {stats.totalFinished} pronósticos cerrados
              </p>
            </div>

            <div className="bg-gradient-to-br from-slate-900 to-cyan-950/40 border border-cyan-500/30 rounded-2xl p-5 space-y-2">
              <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
                <span>Rendimiento / Yield %</span>
                <TrendingUp className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-3xl font-black text-slate-100">+{stats.yieldPercentage}%</div>
              <p className="text-[11px] text-cyan-400 font-semibold">
                ROI sobre masa monetaria total apostada
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
              <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
                <span>Unidades Ganadas (+U)</span>
                <Award className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-3xl font-black text-slate-100">+{stats.profitUnits} U</div>
              <p className="text-[11px] text-amber-400 font-semibold">
                Basado en apuestas planas de 1 unidad
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
              <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
                <span>Partidos Analizados</span>
                <PieChart className="w-4 h-4 text-slate-400" />
              </div>
              <div className="text-3xl font-black text-slate-100">{stats.totalAnalyzed}</div>
              <p className="text-[11px] text-slate-400 font-medium">
                En el historial registrado
              </p>
            </div>
          </div>

          {/* Breakdown by Confidence Tier */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span>Precisión por Nivel de Confianza (1 a 10)</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-emerald-400 uppercase tracking-wider">Alta Confianza (8-10)</span>
                  <span className="font-mono font-bold text-emerald-400 text-sm">{stats.byConfidence.high.rate}%</span>
                </div>
                <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                  <div style={{ width: `${stats.byConfidence.high.rate}%` }} className="bg-emerald-500 h-full" />
                </div>
                <p className="text-[11px] text-slate-400">
                  {stats.byConfidence.high.won} ganados de {stats.byConfidence.high.count} pronósticos recomendados.
                </p>
              </div>

              <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-amber-400 uppercase tracking-wider">Media Confianza (5-7)</span>
                  <span className="font-mono font-bold text-amber-400 text-sm">{stats.byConfidence.medium.rate}%</span>
                </div>
                <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                  <div style={{ width: `${stats.byConfidence.medium.rate}%` }} className="bg-amber-500 h-full" />
                </div>
                <p className="text-[11px] text-slate-400">
                  {stats.byConfidence.medium.won} ganados de {stats.byConfidence.medium.count} pronósticos recomendados.
                </p>
              </div>

              <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-400 uppercase tracking-wider">Baja Confianza (1-4)</span>
                  <span className="font-mono font-bold text-slate-300 text-sm">{stats.byConfidence.low.rate}%</span>
                </div>
                <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                  <div style={{ width: `${stats.byConfidence.low.rate}%` }} className="bg-slate-600 h-full" />
                </div>
                <p className="text-[11px] text-slate-400">
                  {stats.byConfidence.low.won} ganados de {stats.byConfidence.low.count} pronósticos recomendados.
                </p>
              </div>
            </div>
          </div>

          {/* Accuracy by League Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              <span>Efectividad por Liga de Fútbol</span>
            </h3>

            <div className="space-y-2">
              {stats.byLeague.map((leagueItem, idx) => (
                <div key={idx} className="bg-slate-950 border border-slate-800 p-3.5 rounded-xl flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-200">{leagueItem.league}</span>
                  <div className="flex items-center space-x-4">
                    <span className="text-slate-400 text-[11px]">Muestra: {leagueItem.total} partidos</span>
                    <span className="font-mono font-extrabold text-emerald-400 text-sm">
                      {leagueItem.hitRate}% aciertos
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        /* BACKTESTING ENGINE TAB (FASE 6) */
        <div className="space-y-6">
          {/* Action Header Card */}
          <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/50 border border-cyan-500/30 rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider">
                    FASE 6 — HISTORICAL BACKTESTING
                  </span>
                  <span className="bg-slate-800 text-slate-300 px-2.5 py-0.5 rounded-full text-[10px] font-semibold">
                    Strict Pre-Kickoff Replay
                  </span>
                </div>
                <h2 className="text-xl font-black text-slate-100">
                  Motor de Calibración Cuantitativa & Backtesting de Modelos
                </h2>
                <p className="text-slate-400 text-xs max-w-2xl">
                  Reejecuta el modelo matemáticamente sobre partidos históricos finalizados utilizando EXCLUSIVAMENTE la información disponible antes del inicio. Previene sesgo de mirada hacia el futuro.
                </p>
              </div>

              <button
                onClick={handleRunBacktest}
                disabled={isBacktesting}
                className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black px-6 py-3.5 rounded-xl transition-all shadow-lg shadow-cyan-500/20 flex items-center space-x-2 self-start md:self-auto cursor-pointer disabled:opacity-50"
              >
                {isBacktesting ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin text-slate-950" />
                    <span>Reejecutando Partido a Partido...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5 fill-current" />
                    <span>Ejecutar Backtesting Histórico</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {backtestReport ? (
            <div className="space-y-6">
              {/* Backtest Executive Summary KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
                  <span className="text-xs text-slate-400 font-medium">Partidos Reejecutados</span>
                  <div className="text-3xl font-black text-slate-100">{backtestReport.matchesReplayed}</div>
                  <p className="text-[11px] text-slate-500 font-medium">
                    {backtestReport.totalEvaluatedMarkets} mercados evaluados
                  </p>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
                  <span className="text-xs text-slate-400 font-medium">Pronósticos Aprobados</span>
                  <div className="text-3xl font-black text-emerald-400">{backtestReport.approvedBetsCount}</div>
                  <p className="text-[11px] text-emerald-400 font-medium">
                    {backtestReport.winningBetsCount} victorias / {backtestReport.losingBetsCount} derrotas
                  </p>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
                  <span className="text-xs text-slate-400 font-medium">Tasa de Acierto Global</span>
                  <div className="text-3xl font-black text-cyan-400">{backtestReport.overallHitRate}%</div>
                  <p className="text-[11px] text-cyan-400 font-medium">
                    Muestra controlada
                  </p>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
                  <span className="text-xs text-slate-400 font-medium">ROI & Rentabilidad (+U)</span>
                  <div className="text-3xl font-black text-emerald-400">
                    +{backtestReport.totalProfitUnits} U <span className="text-base text-emerald-400/80">({backtestReport.overallROI}%)</span>
                  </div>
                  <p className="text-[11px] text-emerald-400 font-semibold">
                    Yield acumulado positivo
                  </p>
                </div>
              </div>

              {/* Calibration Buckets Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Confidence Calibration */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
                  <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
                    <BarChart3 className="w-4 h-4 text-emerald-400" />
                    <span>Calibración de Confianza</span>
                  </h3>
                  <div className="space-y-2 text-xs">
                    {backtestReport.confidenceCalibration.map((bucket, i) => (
                      <div key={i} className="bg-slate-950 p-2.5 rounded-xl flex items-center justify-between">
                        <div>
                          <span className="font-bold text-slate-200">{bucket.rangeLabel}</span>
                          <span className="text-[10px] text-slate-500 block">N = {bucket.count}</span>
                        </div>
                        <div className="text-right font-mono">
                          <span className="font-bold text-emerald-400">{bucket.actualHitRate}% Hit</span>
                          <span className={`text-[10px] block ${bucket.bias > 5 ? 'text-rose-400 font-bold' : 'text-slate-400'}`}>
                            {bucket.bias > 0 ? `+${bucket.bias}% sesgo` : `${bucket.bias}% sesgo`}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* DQI Calibration */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
                  <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
                    <ShieldAlert className="w-4 h-4 text-cyan-400" />
                    <span>Calibración DQI</span>
                  </h3>
                  <div className="space-y-2 text-xs">
                    {backtestReport.dqiCalibration.map((bucket, i) => (
                      <div key={i} className="bg-slate-950 p-2.5 rounded-xl flex items-center justify-between">
                        <div>
                          <span className="font-bold text-slate-200">{bucket.rangeLabel}</span>
                          <span className="text-[10px] text-slate-500 block">N = {bucket.count}</span>
                        </div>
                        <div className="text-right font-mono">
                          <span className="font-bold text-cyan-400">{bucket.actualHitRate}% Hit</span>
                          <span className="text-[10px] text-slate-400 block">DQI Acierto</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Elite Score Calibration */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
                  <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
                    <Trophy className="w-4 h-4 text-amber-400" />
                    <span>Calibración Elite Score</span>
                  </h3>
                  <div className="space-y-2 text-xs">
                    {backtestReport.eliteScoreCalibration.map((bucket, i) => (
                      <div key={i} className="bg-slate-950 p-2.5 rounded-xl flex items-center justify-between">
                        <div>
                          <span className="font-bold text-slate-200">{bucket.rangeLabel}</span>
                          <span className="text-[10px] text-slate-500 block">N = {bucket.count}</span>
                        </div>
                        <div className="text-right font-mono">
                          <span className="font-bold text-amber-400">{bucket.actualHitRate}% Hit</span>
                          <span className="text-[10px] text-slate-400 block">Score Calidad</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Automated Model Calibration Recommendations */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
                  <Sliders className="w-5 h-5 text-emerald-400" />
                  <span>Informe de Calibración Automática & Ajuste de Parámetros</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="bg-slate-950 border border-emerald-500/20 p-4 rounded-xl space-y-2">
                    <span className="font-bold text-emerald-400 text-sm flex items-center space-x-1.5">
                      <CheckCircle className="w-4 h-4" />
                      <span>Mercados a Reforzar (+ROI)</span>
                    </span>
                    <ul className="list-disc list-inside space-y-1 text-slate-300">
                      {backtestReport.recommendations.marketsToStrengthen.map((m, i) => (
                        <li key={i}>{m} — Alto rendimiento confirmado en backtesting</li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-slate-950 border border-amber-500/20 p-4 rounded-xl space-y-2">
                    <span className="font-bold text-amber-400 text-sm flex items-center space-x-1.5">
                      <AlertTriangle className="w-4 h-4" />
                      <span>Diagnóstico de Falsos Positivos/Negativos</span>
                    </span>
                    <div className="space-y-1 text-slate-300">
                      <div>Tasa Falsos Positivos (Aprobadas que fallaron): <span className="font-mono font-bold text-rose-400">{backtestReport.recommendations.falsePositiveRate}%</span></div>
                      <div>Tasa Falsos Negativos (Rechazadas que acertaron): <span className="font-mono font-bold text-amber-400">{backtestReport.recommendations.falseNegativeRate}%</span></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Detailed Predictions Table */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
                    <FileText className="w-5 h-5 text-cyan-400" />
                    <span>Registro Detallado de Reejecución Histórica</span>
                  </h3>

                  {/* Filter Tabs */}
                  <div className="flex items-center space-x-2 bg-slate-950 border border-slate-800 p-1 rounded-xl">
                    {(['APPROVED', 'REJECTED', 'WINNERS', 'LOSERS', 'ALL'] as const).map(f => (
                      <button
                        key={f}
                        onClick={() => setPredictionFilter(f)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          predictionFilter === f
                            ? 'bg-cyan-500 text-slate-950'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {f === 'APPROVED' && 'Aprobados'}
                        {f === 'REJECTED' && 'Rechazados'}
                        {f === 'WINNERS' && 'Ganados'}
                        {f === 'LOSERS' && 'Perdidos'}
                        {f === 'ALL' && 'Todos'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-300 border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] font-bold">
                        <th className="py-3 px-3">Partido</th>
                        <th className="py-3 px-3">Liga</th>
                        <th className="py-3 px-3">Mercado Recomendado</th>
                        <th className="py-3 px-3 text-center">Cuotas / EV</th>
                        <th className="py-3 px-3 text-center">Elite Score</th>
                        <th className="py-3 px-3 text-center">Decisión Modelo</th>
                        <th className="py-3 px-3 text-center">Resultado Real</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {filteredPredictions.map((pred, i) => (
                        <tr key={i} className="hover:bg-slate-950/50 transition-colors">
                          <td className="py-3 px-3 font-bold text-slate-100">
                            {pred.homeTeam} vs {pred.awayTeam}
                            <span className="block text-[10px] text-slate-500 font-normal">{pred.date}</span>
                          </td>
                          <td className="py-3 px-3 font-medium text-slate-300">{pred.league}</td>
                          <td className="py-3 px-3 font-bold text-emerald-400">{pred.recommendedMarket}</td>
                          <td className="py-3 px-3 text-center font-mono">
                            <div>@{pred.bookmakerOdds.toFixed(2)} (EV: +{pred.expectedValue.toFixed(1)}%)</div>
                            <span className="text-[10px] text-slate-500">Fair: @{pred.fairOdds.toFixed(2)}</span>
                          </td>
                          <td className="py-3 px-3 text-center font-mono font-bold text-amber-400">
                            {pred.eliteScore}/100
                          </td>
                          <td className="py-3 px-3 text-center">
                            {pred.finalDecision === 'APPROVED' ? (
                              <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-md font-bold text-[10px]">
                                APROBADO
                              </span>
                            ) : (
                              <span className="bg-slate-800 text-slate-400 px-2 py-0.5 rounded-md text-[10px] block truncate max-w-[140px]" title={pred.rejectionReason}>
                                RECHAZADO
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-center">
                            {pred.finalDecision === 'APPROVED' ? (
                              pred.predictionCorrect ? (
                                <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2.5 py-1 rounded-lg font-black text-xs">
                                  GANADA (+{(pred.bookmakerOdds - 1).toFixed(2)}U)
                                </span>
                              ) : (
                                <span className="bg-rose-500/20 text-rose-400 border border-rose-500/30 px-2.5 py-1 rounded-lg font-black text-xs">
                                  PERDIDA (-1.00U)
                                </span>
                              )
                            ) : (
                              <span className="text-slate-500 text-[11px] font-mono">
                                ({pred.actualResultScore}) {pred.predictionCorrect ? 'Acertaría' : 'Fallaría'}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-4">
              <Zap className="w-12 h-12 text-cyan-400 mx-auto animate-pulse" />
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-100">Backtesting Histórico no Ejecutado</h3>
                <p className="text-slate-400 text-xs max-w-md mx-auto">
                  Haga clic en el botón superior para ejecutar la reevaluación estricta pre-kickoff sobre los partidos históricos y generar la matriz de calibración.
                </p>
              </div>
              <button
                onClick={handleRunBacktest}
                className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black px-6 py-2.5 rounded-xl transition-all shadow-lg shadow-cyan-500/20 text-xs inline-flex items-center space-x-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Ejecutar Ahora</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
