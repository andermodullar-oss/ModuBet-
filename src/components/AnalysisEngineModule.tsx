import React, { useState } from 'react';
import { MatchFixture, AIAnalysisReport, MarketConfidence } from '../types/index.js';
import { BrainCircuit, Sparkles, AlertCircle, CheckCircle2, TrendingUp, ShieldAlert, Award, ArrowRight, Zap, RefreshCw, BookmarkPlus, Filter, ShieldCheck, Star, ChevronDown, ChevronUp, BarChart3, Info, Activity, Database, Cpu, FileCheck2, SearchCheck, Shield } from 'lucide-react';
import { StatisticalConfidenceEngine } from '../services/AnalysisEngine.js';

interface AnalysisEngineModuleProps {
  matches: MatchFixture[];
  selectedMatch: MatchFixture | null;
  onSelectMatch: (match: MatchFixture) => void;
  onSaveToHistory: (matchId: string, pick: string, odds: number, confidence: number, report: AIAnalysisReport) => void;
}

export const AnalysisEngineModule: React.FC<AnalysisEngineModuleProps> = ({
  matches,
  selectedMatch,
  onSelectMatch,
  onSaveToHistory
}) => {
  const [report, setReport] = useState<AIAnalysisReport | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMarketId, setSavedMarketId] = useState<string | null>(null);
  const [expandedMarketId, setExpandedMarketId] = useState<string | null>(null);

  // Conservative Mode State
  const [conservativeMode, setConservativeMode] = useState<boolean>(true);
  const [conservativeThreshold, setConservativeThreshold] = useState<number>(80);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [showAuditDetails, setShowAuditDetails] = useState<boolean>(false);

  const activeMatch = selectedMatch || (matches.length > 0 ? matches[0] : null);

  const handleGenerateAnalysis = async () => {
    if (!activeMatch) return;
    setIsLoading(true);
    setError(null);
    setSavedMarketId(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ matchId: activeMatch.id, conservativeThreshold })
      });

      if (!response.ok) {
        throw new Error('Error al conectar con el motor analítico ModuBet IA');
      }

      const data: AIAnalysisReport = await response.json();
      setReport(data);
      // Automatically expand top market
      if (data.marketRankings && data.marketRankings.length > 0) {
        setExpandedMarketId(data.marketRankings[0].id);
      }
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Ocurrió un error al procesar el análisis de mercados.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveMarket = (market: MarketConfidence) => {
    if (!report || !activeMatch) return;
    onSaveToHistory(
      activeMatch.id,
      market.marketName,
      market.odds,
      market.confidenceScore,
      report
    );
    setSavedMarketId(market.id);
  };

  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star
          key={i}
          className={`w-3.5 h-3.5 ${
            i <= rating ? 'text-amber-400 fill-amber-400' : 'text-slate-700'
          }`}
        />
      );
    }
    return <div className="flex items-center space-x-0.5">{stars}</div>;
  };

  // Filter rankings by Conservative Mode and category
  const getFilteredRankings = () => {
    if (!report?.marketRankings) return [];
    let list = report.marketRankings;

    if (selectedCategory !== 'ALL') {
      list = list.filter(m => m.category === selectedCategory);
    }

    if (conservativeMode) {
      list = list.filter(m => m.confidenceScore >= conservativeThreshold);
    }

    return list;
  };

  const filteredRankings = getFilteredRankings();

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight flex items-center space-x-2.5">
            <BrainCircuit className="w-6 h-6 text-emerald-400" />
            <span>Motor de Análisis Multimercado IA</span>
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Evaluación sistemática de cuotas, probabilidades y asignación de nivel de confianza (0-100%) por mercado.
          </p>
        </div>

        {/* Conservative Mode Bar */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <ShieldCheck className={`w-5 h-5 ${conservativeMode ? 'text-emerald-400' : 'text-slate-500'}`} />
            <div>
              <div className="text-xs font-bold text-slate-200">Modo Conservador</div>
              <div className="text-[10px] text-slate-400">Umbral: &ge;{conservativeThreshold}% Confianza</div>
            </div>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={conservativeMode}
              onChange={(e) => setConservativeMode(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-300 after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
          </label>
        </div>
      </div>

      {/* Match Selector & Control Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="w-full md:w-auto flex-1">
            <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Partido Seleccionado:
            </label>
            <select
              value={activeMatch?.id || ''}
              onChange={(e) => {
                const match = matches.find(m => m.id === e.target.value);
                if (match) {
                  onSelectMatch(match);
                  setReport(null);
                  setSavedMarketId(null);
                }
              }}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 font-bold focus:outline-none focus:border-emerald-500/50"
            >
              {matches.map(m => (
                <option key={m.id} value={m.id}>
                  [{m.league}] {m.homeTeam.name} vs {m.awayTeam.name} ({m.matchDate})
                </option>
              ))}
            </select>
          </div>

          {/* Conservative Mode Threshold Controls */}
          <div className="w-full md:w-auto flex items-center space-x-3 bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-2">
            <span className="text-xs text-slate-400 font-medium whitespace-nowrap">Filtro Confianza Mínima:</span>
            <input
              type="range"
              min="50"
              max="90"
              step="5"
              value={conservativeThreshold}
              onChange={(e) => setConservativeThreshold(Number(e.target.value))}
              className="w-24 accent-emerald-500"
            />
            <span className="font-mono text-xs font-extrabold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
              {conservativeThreshold}%
            </span>
          </div>

          <button
            onClick={handleGenerateAnalysis}
            disabled={isLoading || !activeMatch}
            className={`w-full md:w-auto flex items-center justify-center space-x-2 px-6 py-3 rounded-xl font-extrabold text-xs transition-all shadow-lg cursor-pointer ${
              isLoading
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20'
            }`}
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
                <span>Evaluando Mercados con IA...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 fill-slate-950" />
                <span>Evaluar Todos los Mercados</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Active Match Brief Card */}
      {activeMatch && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-bold text-emerald-400 uppercase tracking-wide">{activeMatch.league}</span>
            <div className="flex items-center space-x-2">
              {activeMatch.dataOrigin === 'REAL_API' ? (
                <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold flex items-center gap-1">
                  <Database className="w-3 h-3 text-emerald-400" />
                  API REAL (Football-Data.org)
                </span>
              ) : (
                <span className="bg-slate-800 text-slate-400 border border-slate-700 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold flex items-center gap-1">
                  <Cpu className="w-3 h-3 text-slate-400" />
                  MOTOR SIMULADO
                </span>
              )}
              <span className="font-mono bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-full text-[11px]">
                {activeMatch.matchDate} • {activeMatch.kickoffTime} HS
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            {/* Home Team */}
            <div className="flex items-center space-x-4 bg-slate-950/70 border border-slate-800/80 p-3.5 rounded-xl">
              <img src={activeMatch.homeTeam.logo} alt={activeMatch.homeTeam.name} className="w-12 h-12 rounded-full object-cover border border-slate-800" />
              <div>
                <h3 className="font-extrabold text-slate-100 text-base">{activeMatch.homeTeam.name}</h3>
                <p className="text-xs text-slate-400">
                  Posición #{activeMatch.homeTeam.position} • xG {activeMatch.homeTeam.xGFor}
                </p>
                <div className="flex items-center space-x-1 mt-1">
                  <span className="text-[10px] text-slate-500">Forma:</span>
                  {activeMatch.homeTeam.recentForm.map((f, i) => (
                    <span key={i} className="text-[9px] font-bold px-1 rounded bg-slate-800 text-slate-300">{f}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Away Team */}
            <div className="flex items-center space-x-4 bg-slate-950/70 border border-slate-800/80 p-3.5 rounded-xl justify-end text-right">
              <div>
                <h3 className="font-extrabold text-slate-100 text-base">{activeMatch.awayTeam.name}</h3>
                <p className="text-xs text-slate-400">
                  xG {activeMatch.awayTeam.xGFor} • Posición #{activeMatch.awayTeam.position}
                </p>
                <div className="flex items-center justify-end space-x-1 mt-1">
                  <span className="text-[10px] text-slate-500">Forma:</span>
                  {activeMatch.awayTeam.recentForm.map((f, i) => (
                    <span key={i} className="text-[9px] font-bold px-1 rounded bg-slate-800 text-slate-300">{f}</span>
                  ))}
                </div>
              </div>
              <img src={activeMatch.awayTeam.logo} alt={activeMatch.awayTeam.name} className="w-12 h-12 rounded-full object-cover border border-slate-800" />
            </div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 flex items-center space-x-3 text-xs">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Generated Analysis Results */}
      {report && (
        <div className="space-y-6">
          {/* Match Overview & Probabilities Summary */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider text-slate-400">
                Resumen Ejecutivo Multimercado
              </h3>
              <span className="text-[11px] text-slate-400 font-mono">
                {report.marketRankings.length} Mercados Evaluados
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {report.matchOverview}
            </p>

            {/* Probabilities gauge */}
            <div className="space-y-2 pt-2">
              <div className="flex justify-between text-xs text-slate-300 font-medium">
                <span>Victoria Local ({report.probabilisticModel.homeWinProb}%)</span>
                <span>Empate ({report.probabilisticModel.drawProb}%)</span>
                <span>Victoria Visitante ({report.probabilisticModel.awayWinProb}%)</span>
              </div>
              <div className="h-2.5 w-full bg-slate-950 rounded-full overflow-hidden flex">
                <div style={{ width: `${report.probabilisticModel.homeWinProb}%` }} className="bg-emerald-500 h-full" />
                <div style={{ width: `${report.probabilisticModel.drawProb}%` }} className="bg-slate-600 h-full" />
                <div style={{ width: `${report.probabilisticModel.awayWinProb}%` }} className="bg-cyan-500 h-full" />
              </div>
            </div>
          </div>

          {/* Team Performance Analyzer & Statistical Confidence Engine Panel */}
          {activeMatch && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div className="flex items-center space-x-2">
                  <Activity className="w-5 h-5 text-cyan-400" />
                  <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
                    Analizador de Rendimiento & Motor de Confianza Estadística
                  </h3>
                </div>
                <span className="text-[10px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2.5 py-0.5 rounded-full font-bold">
                  MODELO MULTIVARIABLE ACTIVO
                </span>
              </div>

              {/* Team Performance Grid */}
              {(() => {
                const perf = report?.performanceAnalysis || StatisticalConfidenceEngine.calculateMatchPerformance(activeMatch);
                const hp = perf.homePerformance;
                const ap = perf.awayPerformance;

                return (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {/* Home Team Performance Box */}
                      <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-4 space-y-3">
                        <div className="flex items-center justify-between border-b border-slate-800/60 pb-2">
                          <span className="font-extrabold text-xs text-slate-200">{hp.teamName} (Local)</span>
                          <span className="text-[10px] font-mono text-emerald-400 font-bold">
                            {hp.pointsPerMatch5} PPG (Últ. 5)
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="bg-slate-900/60 p-2 rounded border border-slate-800">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] text-slate-500 block">Forma 5/10 partidos</span>
                              <span className="text-[8px] font-mono px-1 py-0.2 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">CALCULADO</span>
                            </div>
                            <div className="font-mono text-xs font-bold text-slate-200 mt-0.5 flex items-center gap-1">
                              <span>{hp.winRate5}% W (5m)</span>
                              <span className="text-slate-500">•</span>
                              <span>{hp.winRate10}% W (10m)</span>
                            </div>
                          </div>

                          <div className="bg-slate-900/60 p-2 rounded border border-slate-800">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] text-slate-500 block">Goles Marcados / Concedidos</span>
                              <span className="text-[8px] font-mono px-1 py-0.2 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                {activeMatch.dataOrigin === 'REAL_API' ? 'API REAL' : 'SIMULADO'}
                              </span>
                            </div>
                            <div className="font-mono text-xs font-bold text-slate-200 mt-0.5">
                              {hp.avgGoalsScored5} / {hp.avgGoalsConceded5}
                            </div>
                          </div>

                          <div className="bg-slate-900/60 p-2 rounded border border-slate-800">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] text-slate-500 block">Rendimiento en Casa</span>
                              <span className="text-[8px] font-mono px-1 py-0.2 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">CALCULADO</span>
                            </div>
                            <div className="font-mono text-xs font-bold text-cyan-400 mt-0.5">
                              {hp.homeWinRate}% Victorias Local
                            </div>
                          </div>

                          <div className="bg-slate-900/60 p-2 rounded border border-slate-800">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] text-slate-500 block">Métricas xG / xGA</span>
                              <span className="text-[8px] font-mono px-1 py-0.2 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">PROYECCIÓN MODELO</span>
                            </div>
                            <div className="font-mono text-xs font-bold text-emerald-400 mt-0.5">
                              {hp.xGAvg} / {hp.xGAAvg}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Away Team Performance Box */}
                      <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-4 space-y-3">
                        <div className="flex items-center justify-between border-b border-slate-800/60 pb-2">
                          <span className="font-extrabold text-xs text-slate-200">{ap.teamName} (Visitante)</span>
                          <span className="text-[10px] font-mono text-cyan-400 font-bold">
                            {ap.pointsPerMatch5} PPG (Últ. 5)
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="bg-slate-900/60 p-2 rounded border border-slate-800">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] text-slate-500 block">Forma 5/10 partidos</span>
                              <span className="text-[8px] font-mono px-1 py-0.2 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">CALCULADO</span>
                            </div>
                            <div className="font-mono text-xs font-bold text-slate-200 mt-0.5 flex items-center gap-1">
                              <span>{ap.winRate5}% W (5m)</span>
                              <span className="text-slate-500">•</span>
                              <span>{ap.winRate10}% W (10m)</span>
                            </div>
                          </div>

                          <div className="bg-slate-900/60 p-2 rounded border border-slate-800">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] text-slate-500 block">Goles Marcados / Concedidos</span>
                              <span className="text-[8px] font-mono px-1 py-0.2 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                {activeMatch.dataOrigin === 'REAL_API' ? 'API REAL' : 'SIMULADO'}
                              </span>
                            </div>
                            <div className="font-mono text-xs font-bold text-slate-200 mt-0.5">
                              {ap.avgGoalsScored5} / {ap.avgGoalsConceded5}
                            </div>
                          </div>

                          <div className="bg-slate-900/60 p-2 rounded border border-slate-800">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] text-slate-500 block">Rendimiento Fuera</span>
                              <span className="text-[8px] font-mono px-1 py-0.2 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">CALCULADO</span>
                            </div>
                            <div className="font-mono text-xs font-bold text-amber-400 mt-0.5">
                              {ap.awayWinRate}% Victorias Fuera
                            </div>
                          </div>

                          <div className="bg-slate-900/60 p-2 rounded border border-slate-800">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] text-slate-500 block">Métricas xG / xGA</span>
                              <span className="text-[8px] font-mono px-1 py-0.2 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">PROYECCIÓN MODELO</span>
                            </div>
                            <div className="font-mono text-xs font-bold text-cyan-400 mt-0.5">
                              {ap.xGAvg} / {ap.xGAAvg}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Statistical Weights Distribution Bar */}
                    <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/80 space-y-2">
                      <div className="flex justify-between items-center text-[11px] text-slate-400 font-medium">
                        <span>Ponderación de Factores del Motor de Confianza:</span>
                        <span className="text-emerald-400 font-mono">100% Ponderado</span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[10px]">
                        <div className="bg-slate-900 p-2 rounded border border-slate-800 text-center">
                          <span className="text-slate-500 block">Forma Reciente</span>
                          <span className="font-bold font-mono text-emerald-400 text-xs">30%</span>
                        </div>
                        <div className="bg-slate-900 p-2 rounded border border-slate-800 text-center">
                          <span className="text-slate-500 block">Tendencia Goles</span>
                          <span className="font-bold font-mono text-cyan-400 text-xs">25%</span>
                        </div>
                        <div className="bg-slate-900 p-2 rounded border border-slate-800 text-center">
                          <span className="text-slate-500 block">Factor Localía</span>
                          <span className="font-bold font-mono text-amber-400 text-xs">15%</span>
                        </div>
                        <div className="bg-slate-900 p-2 rounded border border-slate-800 text-center">
                          <span className="text-slate-500 block">Posición Tabla</span>
                          <span className="font-bold font-mono text-slate-300 text-xs">15%</span>
                        </div>
                        <div className="bg-slate-900 p-2 rounded border border-slate-800 text-center">
                          <span className="text-slate-500 block">Histórico H2H</span>
                          <span className="font-bold font-mono text-slate-300 text-xs">15%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* Data Integrity & Provenance Audit Panel */}
          {report && report.dataIntegrityAudit && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div className="flex items-center space-x-2.5">
                  <FileCheck2 className="w-5 h-5 text-emerald-400" />
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-100 uppercase tracking-wider">
                      Auditoría de Integridad y Trazabilidad de Datos
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Fuente principal: <strong className="text-emerald-400">{report.dataIntegrityAudit.providerName}</strong> • Auditado {new Date(report.dataIntegrityAudit.auditedAt).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowAuditDetails(!showAuditDetails)}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 hover:text-white cursor-pointer transition-all self-start sm:self-auto"
                >
                  <SearchCheck className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{showAuditDetails ? 'Ocultar Desglose' : 'Ver Matriz Completa de Trazabilidad'}</span>
                  {showAuditDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>

              {/* Summary Provenance Pills */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
                <div className="bg-slate-950/80 border border-emerald-500/30 p-2.5 rounded-xl flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase">Hechos API Real</span>
                  <span className="font-black text-emerald-400 text-sm">{report.dataIntegrityAudit.apiFactsCount}</span>
                </div>
                <div className="bg-slate-950/80 border border-cyan-500/30 p-2.5 rounded-xl flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase">Stats Calculadas</span>
                  <span className="font-black text-cyan-400 text-sm">{report.dataIntegrityAudit.calculatedStatsCount}</span>
                </div>
                <div className="bg-slate-950/80 border border-amber-500/30 p-2.5 rounded-xl flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase">Proyecciones Modelo</span>
                  <span className="font-black text-amber-400 text-sm">{report.dataIntegrityAudit.modelProjectionsCount}</span>
                </div>
                <div className="bg-slate-950/80 border border-slate-700 p-2.5 rounded-xl flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase">Simulaciones Fallback</span>
                  <span className="font-black text-slate-400 text-sm">{report.dataIntegrityAudit.simulatedCount}</span>
                </div>
              </div>

              {/* Collapsible Audit Breakdown Table */}
              {showAuditDetails && (
                <div className="mt-3 bg-slate-950/90 border border-slate-800 rounded-xl overflow-hidden text-xs">
                  <div className="p-3 bg-slate-900/80 font-extrabold text-slate-300 border-b border-slate-800 flex items-center justify-between">
                    <span>Matriz Auditada de Métricas y Proveniencia</span>
                    <span className="text-[10px] text-slate-500 font-normal">Garantía de Transparencia Sin Datos Simulados Enmascarados</span>
                  </div>
                  <div className="divide-y divide-slate-800/60 max-h-72 overflow-y-auto font-mono">
                    {report.dataIntegrityAudit.metrics.map((m, idx) => (
                      <div key={idx} className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-900/40">
                        <div className="space-y-0.5">
                          <div className="font-bold text-slate-200">{m.metricName}</div>
                          <div className="text-[10px] text-slate-400 font-sans">{m.sourceDescription}</div>
                        </div>
                        <div className="flex items-center space-x-2 flex-shrink-0">
                          <span className="text-[11px] font-bold text-slate-300 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded">
                            {m.value}
                          </span>
                          <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-md border ${
                            m.origin === 'REAL_API_FACT' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
                            m.origin === 'CALCULATED_STAT' ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30' :
                            m.origin === 'MODEL_PROJECTED' ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' :
                            'bg-slate-800 text-slate-400 border-slate-700'
                          }`}>
                            {m.origin === 'REAL_API_FACT' ? 'HECHO API' :
                             m.origin === 'CALCULATED_STAT' ? 'CALCULADO' :
                             m.origin === 'MODEL_PROJECTED' ? 'PROYECCIÓN MODELO' : 'SIMULADO'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MARKET RANKING HEADLINE SECTION */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 p-4 rounded-2xl">
              <div className="flex items-center space-x-2.5">
                <BarChart3 className="w-5 h-5 text-emerald-400" />
                <div>
                  <h2 className="text-base font-extrabold text-slate-100">
                    Ranking de Mercados por Confianza
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Ordenado estrictamente de mayor a menor puntuación probabilística.
                  </p>
                </div>
              </div>

              {/* Category Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                {['ALL', 'EQUIPO_GOLES', 'GOLES', 'RESULTADO', 'CORNERES', 'AMBOS_MARCAN'].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 rounded-lg text-[10px] font-extrabold transition-all cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    {cat === 'ALL' ? 'Todos los Mercados' : cat.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* NO HIGH CONFIDENCE OPPORTUNITY FOUND BANNER (CONSERVATIVE MODE ACTIVE & NONE PASS THRESHOLD) */}
            {conservativeMode && filteredRankings.length === 0 && (
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-6 text-center space-y-3">
                <ShieldAlert className="w-10 h-10 text-amber-400 mx-auto" />
                <h3 className="text-base font-extrabold text-amber-300">
                  No se encontró ninguna oportunidad de alta confianza para este partido.
                </h3>
                <p className="text-xs text-slate-300 max-w-xl mx-auto leading-relaxed">
                  Bajo el <strong className="text-amber-400">Modo Conservador (umbral de &ge;{conservativeThreshold}% confianza)</strong>, ningún mercado evaluado alcanzó la puntuación de estabilidad requerida. Te sugerimos buscar partidos con mayor claridad estadística o ajustar el filtro.
                </p>
                <button
                  onClick={() => setConservativeMode(false)}
                  className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all cursor-pointer mt-2"
                >
                  <span>Desactivar Temporariamente Modo Conservador</span>
                </button>
              </div>
            )}

            {/* RANKED MARKETS LIST */}
            <div className="space-y-3">
              {filteredRankings.map((market, index) => {
                const isExpanded = expandedMarketId === market.id;
                const isSaved = savedMarketId === market.id;

                return (
                  <div
                    key={market.id}
                    className={`bg-slate-900 border rounded-2xl transition-all overflow-hidden ${
                      index === 0 && !conservativeMode
                        ? 'border-emerald-500/50 shadow-lg shadow-emerald-500/5'
                        : 'border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {/* Main Market Card Header */}
                    <div
                      onClick={() => setExpandedMarketId(isExpanded ? null : market.id)}
                      className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer select-none"
                    >
                      <div className="flex items-start space-x-3.5 flex-1">
                        {/* Rank Badge */}
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-mono font-black text-xs flex-shrink-0 ${
                          index === 0 ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20' :
                          index === 1 ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' :
                          'bg-slate-950 text-slate-400 border border-slate-800'
                        }`}>
                          #{index + 1}
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center space-x-2 flex-wrap">
                            {renderStars(market.starRating)}
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
                              • {market.category.replace('_', ' ')}
                            </span>
                          </div>
                          <h3 className="text-lg font-black text-slate-100 flex items-center space-x-2">
                            <span>{market.marketName}</span>
                          </h3>
                        </div>
                      </div>

                      {/* Right Specs & Actions */}
                      <div className="flex items-center justify-between md:justify-end space-x-4 border-t md:border-t-0 pt-3 md:pt-0 border-slate-800/80">
                        {/* Risk Tag */}
                        <div className="text-right">
                          <div className="text-[10px] text-slate-500 uppercase font-semibold">Nivel de Riesgo</div>
                          <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                            market.riskTier === 'ULTRA_SEGURO' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                            market.riskTier === 'RIESGO_BAJO' ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' :
                            market.riskTier === 'RIESGO_MEDIO' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                            'bg-red-500/20 text-red-400 border border-red-500/30'
                          }`}>
                            {market.riskTier.replace('_', ' ')}
                          </span>
                        </div>

                        {/* Odds Badge */}
                        <div className="text-right">
                          <div className="text-[10px] text-slate-500 uppercase font-semibold">Cuota Mercado</div>
                          <div className="font-mono text-sm font-black text-slate-100">
                            @{market.odds}
                          </div>
                        </div>

                        {/* Confidence Score Pill */}
                        <div className="bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-right">
                          <div className="text-[10px] text-slate-400 uppercase font-semibold">Confianza</div>
                          <div className="font-mono text-base font-black text-emerald-400">
                            {market.confidenceScore}%
                          </div>
                        </div>

                        {/* Chevron button */}
                        <div className="text-slate-500 hover:text-slate-300">
                          {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                        </div>
                      </div>
                    </div>

                    {/* Expanded AI Rationale & Stats Details */}
                    {isExpanded && (
                      <div className="bg-slate-950/80 border-t border-slate-800 p-5 space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                            <Info className="w-4 h-4" />
                            <span>Justificación Analítica e Inteligencia de Datos</span>
                          </div>
                          <p className="text-xs text-slate-200 leading-relaxed font-sans bg-slate-900/60 p-3.5 rounded-xl border border-slate-800/60">
                            {market.aiRationale}
                          </p>
                        </div>

                        {/* Supporting Metrics Badges */}
                        <div className="space-y-2">
                          <div className="text-[11px] font-semibold text-slate-400">Métricas Estadísticas Clave:</div>
                          <div className="flex flex-wrap gap-2">
                            {market.supportingStats.map((stat, sIdx) => (
                              <span
                                key={sIdx}
                                className="bg-slate-900 border border-slate-800 text-slate-300 font-mono text-[11px] px-3 py-1 rounded-lg"
                              >
                                {stat}
                              </span>
                            ))}
                            <span className="bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-mono text-[11px] px-3 py-1 rounded-lg">
                              Cuota Justa IA: @{market.fairOdds}
                            </span>
                            <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[11px] px-3 py-1 rounded-lg">
                              Ventaja de Valor: +{market.valueEdge}%
                            </span>
                          </div>
                        </div>

                        {/* Action Bar */}
                        <div className="pt-2 flex justify-end">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSaveMarket(market);
                            }}
                            disabled={isSaved}
                            className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                              isSaved
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 cursor-default'
                                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/10'
                            }`}
                          >
                            {isSaved ? (
                              <>
                                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                <span>Guardado en Historial</span>
                              </>
                            ) : (
                              <>
                                <BookmarkPlus className="w-4 h-4" />
                                <span>Guardar Mercado en Historial</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
