import React, { useState } from 'react';
import { 
  ExplainableDecisionReport, 
  UncertaintySeverity, 
  OpportunityRarityCategory 
} from '../types/index.js';
import { 
  Brain, 
  Sparkles, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  ShieldCheck, 
  Layers, 
  HelpCircle, 
  Activity, 
  BarChart3, 
  Award, 
  X, 
  Zap, 
  ArrowRight,
  Sliders,
  FileText,
  Lock,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface ExplainableReportViewProps {
  report: ExplainableDecisionReport;
  onClose?: () => void;
  isModal?: boolean;
}

export const ExplainableReportView: React.FC<ExplainableReportViewProps> = ({ 
  report, 
  onClose,
  isModal = true 
}) => {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'FACTORS' | 'MATRIX' | 'TIMELINE' | 'QA'>('OVERVIEW');
  const [expandedQA, setExpandedQA] = useState<string | null>('whyThisMarket');

  const getRarityBadge = (category: OpportunityRarityCategory) => {
    switch (category) {
      case 'ELITE':
        return {
          bg: 'bg-gradient-to-r from-amber-500/20 via-emerald-500/20 to-cyan-500/20 border-amber-500/50 text-amber-300',
          icon: <Award className="w-4 h-4 text-amber-400" />,
          label: 'OPORTUNIDAD ÉLITE (TOP 5%)'
        };
      case 'RARE':
        return {
          bg: 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300',
          icon: <Sparkles className="w-4 h-4 text-cyan-400" />,
          label: 'OPORTUNIDAD RARA (TOP 15%)'
        };
      case 'STRONG':
        return {
          bg: 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300',
          icon: <TrendingUp className="w-4 h-4 text-emerald-400" />,
          label: 'OPORTUNIDAD FUERTE (TOP 35%)'
        };
      case 'GOOD':
        return {
          bg: 'bg-blue-500/20 border-blue-500/40 text-blue-300',
          icon: <CheckCircle2 className="w-4 h-4 text-blue-400" />,
          label: 'OPORTUNIDAD BUENA'
        };
      default:
        return {
          bg: 'bg-slate-800 border-slate-700 text-slate-300',
          icon: <Activity className="w-4 h-4 text-slate-400" />,
          label: 'OPORTUNIDAD COMÚN'
        };
    }
  };

  const getSeverityBadge = (severity: UncertaintySeverity) => {
    switch (severity) {
      case 'CRITICAL':
        return 'bg-rose-500/20 border-rose-500/40 text-rose-400';
      case 'HIGH':
        return 'bg-amber-500/20 border-amber-500/40 text-amber-400';
      case 'MEDIUM':
        return 'bg-yellow-500/20 border-yellow-500/40 text-yellow-300';
      case 'LOW':
        return 'bg-slate-800 border-slate-700 text-slate-400';
    }
  };

  const rarityInfo = getRarityBadge(report.rarityAnalysis.rarityCategory);

  const containerContent = (
    <div className="space-y-6 text-slate-100">
      {/* Top Header Card */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-emerald-500/30 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider flex items-center space-x-1.5">
                <Brain className="w-3.5 h-3.5" />
                <span>EXPLAINABLE INTELLIGENCE ENGINE (FASE 7)</span>
              </span>

              <span className={`border px-3 py-1 rounded-full text-[11px] font-black tracking-wider flex items-center space-x-1.5 ${rarityInfo.bg}`}>
                {rarityInfo.icon}
                <span>{rarityInfo.label}</span>
              </span>
            </div>

            <h2 className="text-2xl font-black tracking-tight text-slate-100">
              Justificación de Decisión: <span className="text-emerald-400">{report.selectedMarketName}</span>
            </h2>
            <p className="text-xs text-slate-400">
              Desglose cuantitativo de factores ponderados, matriz de mercado comparativa y benchmark de backtesting.
            </p>
          </div>

          {onClose && (
            <button
              onClick={onClose}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 p-2 rounded-xl transition-colors cursor-pointer self-start md:self-auto"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Executive Summary Banner */}
        <div className="mt-4 bg-slate-950/80 border border-slate-800 p-4 rounded-xl text-xs space-y-2">
          <div className="font-bold text-slate-300 flex items-center space-x-2">
            <FileText className="w-4 h-4 text-emerald-400" />
            <span>Resumen Ejecutivo de la Recomendación</span>
          </div>
          <p className="text-slate-300 leading-relaxed font-normal">
            {report.executiveSummary}
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800 p-1.5 rounded-xl overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('OVERVIEW')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-2 whitespace-nowrap ${
            activeTab === 'OVERVIEW'
              ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Visión General & Selección</span>
        </button>

        <button
          onClick={() => setActiveTab('FACTORS')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-2 whitespace-nowrap ${
            activeTab === 'FACTORS'
              ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Ranking de Factores (+ / -)</span>
        </button>

        <button
          onClick={() => setActiveTab('MATRIX')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-2 whitespace-nowrap ${
            activeTab === 'MATRIX'
              ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Matriz Comparativa de Mercados</span>
        </button>

        <button
          onClick={() => setActiveTab('TIMELINE')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-2 whitespace-nowrap ${
            activeTab === 'TIMELINE'
              ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>Timeline del Pipeline AI</span>
        </button>

        <button
          onClick={() => setActiveTab('QA')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-2 whitespace-nowrap ${
            activeTab === 'QA'
              ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Transparencia & Preguntas Clave</span>
        </button>
      </div>

      {/* TAB 1: OVERVIEW & SELECTION JUSTIFICATION */}
      {activeTab === 'OVERVIEW' && (
        <div className="space-y-6">
          {/* Historical Backtesting Rarity Card */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/40 border border-cyan-500/30 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Zap className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-bold text-slate-100">Benchmark de Rareza & Backtesting Histórico</h3>
              </div>
              <span className="bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 px-3 py-1 rounded-full text-xs font-mono font-bold">
                MUESTRA DE CONTROL HISTÓRICO
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-950 p-4 rounded-xl space-y-1">
                <span className="text-xs text-slate-400">Percentil de Calidad Histórica</span>
                <div className="text-2xl font-black text-cyan-400 font-mono">
                  Superior al {report.rarityAnalysis.percentileRank}%
                </div>
                <p className="text-[11px] text-slate-400">
                  De todas las oportunidades analizadas en el dataset de backtesting
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl space-y-1">
                <span className="text-xs text-slate-400">Perfil de Rendimiento Histórico (ROI)</span>
                <div className="text-2xl font-black text-emerald-400 font-mono">
                  +{report.rarityAnalysis.historicalRoiProfile}% ROI
                </div>
                <p className="text-[11px] text-slate-400">
                  Rendimiento promedio generado por este perfil estocástico
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
              {report.rarityAnalysis.explanationText}
            </p>
          </div>

          {/* Justification of Selected Market */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span>¿Por qué se seleccionó este mercado frente a las alternativas?</span>
            </h3>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
              <div className="font-bold text-emerald-400">Justificación Cuantitativa Principal:</div>
              <p className="text-slate-300 leading-relaxed">
                {report.selectionJustification}
              </p>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
              <div className="font-bold text-amber-400">Resumen de Rechazo de Mercados Competidores:</div>
              <p className="text-slate-300 leading-relaxed">
                {report.competingRejectionSummary}
              </p>
            </div>

            {/* Top Mathematical Factors Badges */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-400 block">Factores Matemáticos con Mayor Influencia:</span>
              <div className="flex flex-wrap gap-2">
                {report.topMathematicalFactors.map((factor, i) => (
                  <span key={i} className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs px-3 py-1.5 rounded-lg font-mono font-medium">
                    +{factor}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: WEIGHTED FACTORS RANKING (+ & -) */}
      {activeTab === 'FACTORS' && (
        <div className="space-y-6">
          {/* Positive Factors Ranking */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
              <span>Ranking de Factores Positivos (Contribución Ponderada %)</span>
            </h3>

            <div className="space-y-4">
              {report.positiveFactors.map((f, i) => (
                <div key={i} className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                    <div className="font-bold text-slate-200 flex items-center space-x-2">
                      <span className="bg-emerald-500/20 text-emerald-400 text-[10px] px-2 py-0.5 rounded font-mono">
                        #{i + 1}
                      </span>
                      <span>{f.factorName}</span>
                    </div>
                    <div className="flex items-center space-x-3 text-slate-400 font-mono text-[11px]">
                      <span>Peso: {f.weight}/10</span>
                      <span className="font-black text-emerald-400 text-xs">
                        {f.contributionPercent}% contribución
                      </span>
                    </div>
                  </div>

                  <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                    <div 
                      style={{ width: `${Math.min(100, f.contributionPercent * 3)}%` }} 
                      className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                    />
                  </div>

                  <p className="text-[11px] text-slate-400">
                    {f.explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Negative Factors Ranking / Sources of Uncertainty */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              <span>Fuentes de Incertidumbre & Riesgo Controlado</span>
            </h3>

            <div className="space-y-3">
              {report.negativeFactors.map((f, i) => (
                <div key={i} className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-200">{f.factorName}</span>
                    <span className={`border px-2.5 py-0.5 rounded text-[10px] font-bold ${getSeverityBadge(f.severity)}`}>
                      SEVERIDAD: {f.severity}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400">
                    {f.explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MARKET COMPARISON MATRIX */}
      {activeTab === 'MATRIX' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <Layers className="w-5 h-5 text-emerald-400" />
              <span>Matriz Comparativa de Todos los Mercados Evaluados</span>
            </h3>
            <p className="text-xs text-slate-400">
              Evaluación estricta de todos los mercados del partido para identificar por qué uno superó a los demás.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] font-bold">
                  <th className="py-3 px-3">Rank</th>
                  <th className="py-3 px-3">Mercado Evaluado</th>
                  <th className="py-3 px-3">Categoría</th>
                  <th className="py-3 px-3 text-center">Elite Score</th>
                  <th className="py-3 px-3 text-center">Confianza %</th>
                  <th className="py-3 px-3 text-center">EV %</th>
                  <th className="py-3 px-3 text-center">DQI</th>
                  <th className="py-3 px-3 text-center">Estado</th>
                  <th className="py-3 px-3">Razón de Selección / Descarte</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {report.marketComparisonMatrix.map((m, idx) => (
                  <tr 
                    key={idx} 
                    className={`transition-colors ${
                      m.status === 'APPROVED' 
                        ? 'bg-emerald-950/30 font-semibold' 
                        : 'hover:bg-slate-950/50'
                    }`}
                  >
                    <td className="py-3 px-3 font-mono font-bold text-slate-400">
                      #{m.rank}
                    </td>
                    <td className="py-3 px-3 font-bold text-slate-100">
                      {m.marketName}
                    </td>
                    <td className="py-3 px-3 text-slate-400 text-[11px]">
                      {m.category}
                    </td>
                    <td className="py-3 px-3 text-center font-mono font-bold text-amber-400">
                      {m.eliteScore}/100
                    </td>
                    <td className="py-3 px-3 text-center font-mono text-emerald-400">
                      {m.confidenceScore}%
                    </td>
                    <td className="py-3 px-3 text-center font-mono text-cyan-400">
                      +{m.expectedValue.toFixed(1)}%
                    </td>
                    <td className="py-3 px-3 text-center font-mono text-slate-400">
                      {m.dqiScore}/100
                    </td>
                    <td className="py-3 px-3 text-center">
                      {m.status === 'APPROVED' && (
                        <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded font-bold text-[10px]">
                          APROBADO
                        </span>
                      )}
                      {m.status === 'COLLAPSED' && (
                        <span className="bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded font-bold text-[10px]">
                          COLAPSADO
                        </span>
                      )}
                      {m.status === 'REJECTED' && (
                        <span className="bg-slate-800 text-slate-400 px-2 py-0.5 rounded text-[10px]">
                          RECHAZADO
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-[11px] text-slate-400 max-w-xs truncate" title={m.rejectionReason}>
                      {m.rejectionReason}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: EXPLAINABLE AI REASONING PIPELINE TIMELINE */}
      {activeTab === 'TIMELINE' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <Activity className="w-5 h-5 text-cyan-400" />
              <span>Pipeline Secuencial de Razonamiento Algorítmico (10 Etapas)</span>
            </h3>
            <p className="text-xs text-slate-400">
              Trazabilidad transparente de cada fase de procesamiento ejecutada por el motor.
            </p>
          </div>

          <div className="relative border-l-2 border-slate-800 ml-4 pl-6 space-y-6">
            {report.reasoningPipeline.map((step, idx) => (
              <div key={idx} className="relative">
                {/* Node Bullet */}
                <div className={`absolute -left-[31px] top-0 w-4 h-4 rounded-full border-2 bg-slate-950 flex items-center justify-center ${
                  step.status === 'PASSED' 
                    ? 'border-emerald-400 text-emerald-400' 
                    : step.status === 'WARNING' 
                    ? 'border-amber-400 text-amber-400' 
                    : 'border-rose-400 text-rose-400'
                }`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${
                    step.status === 'PASSED' ? 'bg-emerald-400' : step.status === 'WARNING' ? 'bg-amber-400' : 'bg-rose-400'
                  }`} />
                </div>

                <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-100">{step.stepName}</span>
                    <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                      step.status === 'PASSED' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                    }`}>
                      {step.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {step.detail}
                  </p>
                  <span className="text-[10px] text-slate-500 font-mono block">
                    Timestamp: {step.timestamp}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: DECISION TRANSPARENCY Q&A */}
      {activeTab === 'QA' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <HelpCircle className="w-5 h-5 text-amber-400" />
              <span>Transparencia Algorítmica & Preguntas Fundamentales</span>
            </h3>
            <p className="text-xs text-slate-400">
              Respuestas cuantitativas directas para auditoría humana del modelo.
            </p>
          </div>

          <div className="space-y-3 text-xs">
            {/* Q1 */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
              <button
                onClick={() => setExpandedQA(expandedQA === 'whyThisMarket' ? null : 'whyThisMarket')}
                className="w-full p-4 flex items-center justify-between text-left font-bold text-slate-100 cursor-pointer hover:bg-slate-900/50"
              >
                <span>¿Por qué este mercado?</span>
                {expandedQA === 'whyThisMarket' ? <ChevronUp className="w-4 h-4 text-emerald-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
              </button>
              {expandedQA === 'whyThisMarket' && (
                <div className="px-4 pb-4 text-slate-300 border-t border-slate-800/60 pt-3 leading-relaxed">
                  {report.transparencyQA.whyThisMarket}
                </div>
              )}
            </div>

            {/* Q2 */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
              <button
                onClick={() => setExpandedQA(expandedQA === 'whyNow' ? null : 'whyNow')}
                className="w-full p-4 flex items-center justify-between text-left font-bold text-slate-100 cursor-pointer hover:bg-slate-900/50"
              >
                <span>¿Por qué ahora?</span>
                {expandedQA === 'whyNow' ? <ChevronUp className="w-4 h-4 text-emerald-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
              </button>
              {expandedQA === 'whyNow' && (
                <div className="px-4 pb-4 text-slate-300 border-t border-slate-800/60 pt-3 leading-relaxed">
                  {report.transparencyQA.whyNow}
                </div>
              )}
            </div>

            {/* Q3 */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
              <button
                onClick={() => setExpandedQA(expandedQA === 'whyNotAnotherMarket' ? null : 'whyNotAnotherMarket')}
                className="w-full p-4 flex items-center justify-between text-left font-bold text-slate-100 cursor-pointer hover:bg-slate-900/50"
              >
                <span>¿Por qué no otro mercado?</span>
                {expandedQA === 'whyNotAnotherMarket' ? <ChevronUp className="w-4 h-4 text-emerald-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
              </button>
              {expandedQA === 'whyNotAnotherMarket' && (
                <div className="px-4 pb-4 text-slate-300 border-t border-slate-800/60 pt-3 leading-relaxed">
                  {report.transparencyQA.whyNotAnotherMarket}
                </div>
              )}
            </div>

            {/* Q4 */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
              <button
                onClick={() => setExpandedQA(expandedQA === 'whatWouldInvalidate' ? null : 'whatWouldInvalidate')}
                className="w-full p-4 flex items-center justify-between text-left font-bold text-slate-100 cursor-pointer hover:bg-slate-900/50"
              >
                <span>¿Qué invalidaría esta recomendación?</span>
                {expandedQA === 'whatWouldInvalidate' ? <ChevronUp className="w-4 h-4 text-emerald-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
              </button>
              {expandedQA === 'whatWouldInvalidate' && (
                <div className="px-4 pb-4 text-slate-300 border-t border-slate-800/60 pt-3 leading-relaxed">
                  {report.transparencyQA.whatWouldInvalidate}
                </div>
              )}
            </div>

            {/* Q5 */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
              <button
                onClick={() => setExpandedQA(expandedQA === 'whatMissingDataCouldChange' ? null : 'whatMissingDataCouldChange')}
                className="w-full p-4 flex items-center justify-between text-left font-bold text-slate-100 cursor-pointer hover:bg-slate-900/50"
              >
                <span>¿Qué información faltante podría cambiar esta decisión?</span>
                {expandedQA === 'whatMissingDataCouldChange' ? <ChevronUp className="w-4 h-4 text-emerald-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
              </button>
              {expandedQA === 'whatMissingDataCouldChange' && (
                <div className="px-4 pb-4 text-slate-300 border-t border-slate-800/60 pt-3 leading-relaxed">
                  {report.transparencyQA.whatMissingDataCouldChange}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (!isModal) {
    return containerContent;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto my-auto scrollbar-thin">
        {containerContent}
      </div>
    </div>
  );
};
