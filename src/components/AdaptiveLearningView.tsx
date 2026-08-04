import React, { useState } from 'react';
import { 
  AdaptiveModelCalibrationReport, 
  ExplainableAdjustmentLog, 
  LeagueCalibrationProfile, 
  MarketCalibrationProfile 
} from '../types/index.js';
import { AdaptiveWeightEngine } from '../services/AdaptiveWeightEngine.js';
import { 
  Brain, 
  Sparkles, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  ShieldCheck, 
  Activity, 
  BarChart3, 
  Award, 
  RefreshCw, 
  Sliders, 
  SlidersHorizontal,
  Layers, 
  Lock, 
  HelpCircle, 
  ChevronDown, 
  ChevronUp,
  Clock,
  PieChart,
  Zap,
  Shield
} from 'lucide-react';

export const AdaptiveLearningView: React.FC = () => {
  const [report, setReport] = useState<AdaptiveModelCalibrationReport>(() => AdaptiveWeightEngine.getLatestReport());
  const [isRecalibrating, setIsRecalibrating] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'LEAGUES' | 'MARKETS' | 'CONFIDENCE_CURVE' | 'DIMENSIONS_10' | 'AUDIT_LOGS'>('LEAGUES');
  const [dimensionFilter, setDimensionFilter] = useState<string>('Rango de Cuotas');

  const handleRunRecalibration = () => {
    setIsRecalibrating(true);
    setTimeout(() => {
      const updated = AdaptiveWeightEngine.runSelfCalibrationCycle();
      setReport(updated);
      setIsRecalibrating(false);
    }, 500);
  };

  const driftInfo = report.driftResult;

  return (
    <div className="space-y-6 text-slate-100">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-emerald-500/30 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-56 h-56 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider flex items-center space-x-1.5">
                <Brain className="w-3.5 h-3.5" />
                <span>MODELO AUTOCALIBRABLE (FASE 8)</span>
              </span>

              <span className="bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider flex items-center space-x-1.5">
                <Shield className="w-3.5 h-3.5" />
                <span>SAFETY LAYER: MAX ±5% / CICLO</span>
              </span>
            </div>

            <h2 className="text-2xl font-black tracking-tight text-slate-100">
              Motor Adaptativo de Pesos & Aprendizaje Histórico
            </h2>
            <p className="text-xs text-slate-400 max-w-3xl">
              El modelo ajusta automáticamente multiplicadores de confianza por liga, mercado y rango de cuota mediante aprendizaje determinista transparente, detectando deriva estadística sin cajas negras.
            </p>
          </div>

          <button
            onClick={handleRunRecalibration}
            disabled={isRecalibrating}
            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black px-5 py-3 rounded-xl transition-all shadow-lg shadow-emerald-500/20 cursor-pointer flex items-center space-x-2 self-start md:self-auto disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isRecalibrating ? 'animate-spin' : ''}`} />
            <span>{isRecalibrating ? 'Recalibrando...' : 'Ejecutar Recalibración Automática'}</span>
          </button>
        </div>

        {/* Top Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-800">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
            <span className="text-[11px] text-slate-400 font-medium">Muestras de Aprendizaje</span>
            <div className="text-2xl font-black text-slate-100 font-mono">
              {report.totalLearningSamples} <span className="text-xs text-slate-500">partidos</span>
            </div>
            <p className="text-[10px] text-slate-500">Registros completados</p>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
            <span className="text-[11px] text-slate-400 font-medium">Tasa de Acierto Global</span>
            <div className="text-2xl font-black text-emerald-400 font-mono">
              {report.overallHitRate}%
            </div>
            <p className="text-[10px] text-emerald-500/80">ROI: +{report.overallRoi}%</p>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
            <span className="text-[11px] text-slate-400 font-medium">Error de Calibración</span>
            <div className="text-2xl font-black text-cyan-400 font-mono">
              {report.overallCalibrationError}%
            </div>
            <p className="text-[10px] text-slate-500">Desviación esperada vs real</p>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
            <span className="text-[11px] text-slate-400 font-medium">Ajustes Registrados</span>
            <div className="text-2xl font-black text-amber-400 font-mono">
              {report.adjustmentLogs.length}
            </div>
            <p className="text-[10px] text-slate-500">Logs explicables generados</p>
          </div>
        </div>
      </div>

      {/* Drift Detection Alert Banner */}
      <div className={`p-5 rounded-2xl border ${
        driftInfo.isDriftDetected 
          ? 'bg-amber-950/30 border-amber-500/50 text-amber-200' 
          : 'bg-emerald-950/20 border-emerald-500/30 text-emerald-200'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start space-x-3">
            {driftInfo.isDriftDetected ? (
              <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
            ) : (
              <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
            )}

            <div className="space-y-1">
              <div className="font-bold text-sm flex items-center space-x-2">
                <span>Detección de Deriva Estadística (Drift Detector):</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-black font-mono uppercase ${
                  driftInfo.isDriftDetected ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                }`}>
                  ESTADO: {driftInfo.driftSeverity === 'NONE' ? 'ESTABLE' : driftInfo.driftSeverity}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {driftInfo.explanation}
              </p>
            </div>
          </div>

          <div className="bg-slate-950/80 px-4 py-2 rounded-xl border border-slate-800 text-xs font-mono whitespace-nowrap self-start sm:self-auto space-y-0.5">
            <div className="text-slate-400 text-[10px]">Rendimiento Reciente (últ. 25):</div>
            <div className="font-bold text-slate-100">{driftInfo.recentHitRate}% vs {driftInfo.historicalBaselineHitRate}% base</div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800 p-1.5 rounded-xl overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('LEAGUES')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-2 whitespace-nowrap ${
            activeTab === 'LEAGUES'
              ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Calibración por Liga ({report.leagueProfiles.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('MARKETS')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-2 whitespace-nowrap ${
            activeTab === 'MARKETS'
              ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Calibración por Mercado ({report.marketProfiles.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('CONFIDENCE_CURVE')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-2 whitespace-nowrap ${
            activeTab === 'CONFIDENCE_CURVE'
              ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Curva de Probabilidad Reales</span>
        </button>

        <button
          onClick={() => setActiveTab('DIMENSIONS_10')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-2 whitespace-nowrap ${
            activeTab === 'DIMENSIONS_10'
              ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <PieChart className="w-3.5 h-3.5" />
          <span>Explorador 10 Dimensiones</span>
        </button>

        <button
          onClick={() => setActiveTab('AUDIT_LOGS')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-2 whitespace-nowrap ${
            activeTab === 'AUDIT_LOGS'
              ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Logs Explicables ({report.adjustmentLogs.length})</span>
        </button>
      </div>

      {/* TAB 1: LEAGUE CALIBRATION PROFILES */}
      {activeTab === 'LEAGUES' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
                <Sliders className="w-5 h-5 text-emerald-400" />
                <span>Perfiles de Calibración por Competición</span>
              </h3>
              <p className="text-xs text-slate-400">
                Ajuste fino individualizado para cada liga respetando límites matemáticos de seguridad (máx ±5% por ciclo).
              </p>
            </div>

            <span className="text-[10px] bg-slate-950 text-slate-400 border border-slate-800 px-3 py-1 rounded-full font-mono self-start sm:self-auto">
              Límites Multiplicadores: 0.70x – 1.30x
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] font-bold">
                  <th className="py-3 px-3">Competición / Liga</th>
                  <th className="py-3 px-3 text-center">Muestras</th>
                  <th className="py-3 px-3 text-center">Acierto Real</th>
                  <th className="py-3 px-3 text-center">Acierto Esperado</th>
                  <th className="py-3 px-3 text-center">ROI %</th>
                  <th className="py-3 px-3 text-center">Multiplicador Confianza</th>
                  <th className="py-3 px-3 text-center">Sensibilidad DQI</th>
                  <th className="py-3 px-3 text-center">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {report.leagueProfiles.map((p, idx) => (
                  <tr key={idx} className="hover:bg-slate-950/50 transition-colors">
                    <td className="py-3 px-3 font-sans font-bold text-slate-100">
                      {p.league}
                    </td>
                    <td className="py-3 px-3 text-center text-slate-300">
                      {p.totalSamples}
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-emerald-400">
                      {p.hitRate}%
                    </td>
                    <td className="py-3 px-3 text-center text-slate-400">
                      {p.expectedHitRate}%
                    </td>
                    <td className={`py-3 px-3 text-center font-bold ${p.roi >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {p.roi >= 0 ? `+${p.roi}%` : `${p.roi}%`}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className={`px-2.5 py-1 rounded-lg font-bold ${
                        p.confidenceMultiplier > 1.0 
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                          : p.confidenceMultiplier < 1.0 
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' 
                          : 'bg-slate-800 text-slate-300'
                      }`}>
                        {p.confidenceMultiplier.toFixed(2)}x
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center text-cyan-400">
                      {p.dqiSensitivityWeight.toFixed(2)}x
                    </td>
                    <td className="py-3 px-3 text-center font-sans">
                      {p.calibrationStatus === 'CALIBRATED' && (
                        <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded text-[10px] font-bold">
                          CALIBRADO
                        </span>
                      )}
                      {p.calibrationStatus === 'DRIFT_DETECTED' && (
                        <span className="bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded text-[10px] font-bold">
                          DERIVA
                        </span>
                      )}
                      {p.calibrationStatus === 'INSUFFICIENT_DATA' && (
                        <span className="bg-slate-800 text-slate-400 px-2 py-0.5 rounded text-[10px]">
                          MUESTRA BAJA
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: MARKET CALIBRATION PROFILES */}
      {activeTab === 'MARKETS' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <Layers className="w-5 h-5 text-emerald-400" />
              <span>Calibración Independiente por Tipo de Mercado</span>
            </h3>
            <p className="text-xs text-slate-400">
              Cada mercado aprende sus sesgos históricos de probabilidad y ajusta su multiplicador.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {report.marketProfiles.map((m, idx) => (
              <div key={idx} className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-black text-sm text-slate-100">{m.market}</span>
                  <span className={`px-2.5 py-0.5 rounded font-mono font-bold text-[10px] ${
                    m.calibrationStatus === 'OPTIMAL' 
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                      : m.calibrationStatus === 'OVERESTIMATED' 
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' 
                      : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                  }`}>
                    {m.calibrationStatus}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
                  <div className="bg-slate-900/60 p-2 rounded-lg">
                    <span className="text-[10px] text-slate-500 block font-sans">Acierto Real</span>
                    <span className="font-bold text-emerald-400">{m.hitRate}%</span>
                  </div>
                  <div className="bg-slate-900/60 p-2 rounded-lg">
                    <span className="text-[10px] text-slate-500 block font-sans">Esperado</span>
                    <span className="text-slate-300">{m.expectedHitRate}%</span>
                  </div>
                  <div className="bg-slate-900/60 p-2 rounded-lg">
                    <span className="text-[10px] text-slate-500 block font-sans">Multiplicador</span>
                    <span className="font-bold text-amber-400">{m.confidenceMultiplier.toFixed(2)}x</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono pt-1">
                  <span>Muestras: {m.totalSamples} ({m.wins}W - {m.losses}L)</span>
                  <span className={m.roi >= 0 ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                    ROI: {m.roi >= 0 ? `+${m.roi}%` : `${m.roi}%`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: CONFIDENCE PROBABILITY CURVE */}
      {activeTab === 'CONFIDENCE_CURVE' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <BarChart3 className="w-5 h-5 text-cyan-400" />
              <span>Curva de Calibración de Probabilidades (Predicho vs Observado)</span>
            </h3>
            <p className="text-xs text-slate-400">
              Evaluación por rangos estocásticos para eliminar sobreestimación o subestimación sistemática.
            </p>
          </div>

          <div className="space-y-4 pt-2">
            {report.confidenceBuckets.map((b, idx) => (
              <div key={idx} className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                  <span className="font-bold text-slate-200">
                    Rango Probabilidad Modelo: <span className="text-emerald-400 font-mono">{b.bucketName}</span>
                  </span>
                  <div className="flex items-center space-x-4 font-mono text-[11px] text-slate-400">
                    <span>Muestras: {b.totalSamples}</span>
                    <span>Sesgo: <strong className={b.bias > 0 ? 'text-amber-400' : 'text-emerald-400'}>{b.bias > 0 ? `+${b.bias}% (Sobreestimado)` : `${b.bias}%`}</strong></span>
                  </div>
                </div>

                {/* Visual Bar Comparison */}
                <div className="space-y-1.5 text-[11px]">
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Probabilidad Predicha Modelo (Promedio):</span>
                    <span className="font-mono text-cyan-400 font-bold">{b.avgPredictedProbability}%</span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-900 rounded-full overflow-hidden">
                    <div style={{ width: `${b.avgPredictedProbability}%` }} className="bg-cyan-500 h-full rounded-full" />
                  </div>

                  <div className="flex items-center justify-between text-slate-400 pt-1">
                    <span>Tasa de Aciertos Real Observada:</span>
                    <span className="font-mono text-emerald-400 font-bold">{b.observedHitRate}%</span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-900 rounded-full overflow-hidden">
                    <div style={{ width: `${b.observedHitRate}%` }} className="bg-emerald-500 h-full rounded-full" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: 10-DIMENSIONAL HISTORICAL EXPLORER */}
      {activeTab === 'DIMENSIONS_10' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
                <PieChart className="w-5 h-5 text-emerald-400" />
                <span>Explorador de Rendimiento en 10 Dimensiones Históricas</span>
              </h3>
              <p className="text-xs text-slate-400">
                Desglose analítico completo por cuota, confianza, DQI, día, etapa de temporada y equipos.
              </p>
            </div>

            <select
              value={dimensionFilter}
              onChange={(e) => setDimensionFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl px-3 py-2 font-bold focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              <option value="Rango de Cuotas">Dimension: Rango de Cuotas</option>
              <option value="Rango de Confianza">Dimension: Rango de Confianza</option>
              <option value="Rango de Calidad (DQI)">Dimension: Rango de Calidad (DQI)</option>
              <option value="Rango Elite Score">Dimension: Rango Elite Score</option>
              <option value="Día de la Semana">Dimension: Día de la Semana</option>
              <option value="Etapa de Temporada">Dimension: Etapa de Temporada</option>
              <option value="Equipo Local">Dimension: Equipo Local</option>
              <option value="Equipo Visitante">Dimension: Equipo Visitante</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {report.dimensionBreakdown
              .filter(d => d.dimensionName === dimensionFilter)
              .map((item, idx) => (
                <div key={idx} className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">
                  <div className="font-bold text-xs text-slate-200 truncate">{item.category}</div>
                  
                  <div className="grid grid-cols-2 gap-2 font-mono text-[11px] pt-1">
                    <div className="bg-slate-900 p-2 rounded-lg">
                      <span className="text-[10px] text-slate-500 block">Acierto</span>
                      <span className="font-bold text-emerald-400">{item.hitRate}%</span>
                    </div>
                    <div className="bg-slate-900 p-2 rounded-lg">
                      <span className="text-[10px] text-slate-500 block">ROI</span>
                      <span className={item.avgRoi >= 0 ? 'font-bold text-emerald-400' : 'font-bold text-rose-400'}>
                        {item.avgRoi >= 0 ? `+${item.avgRoi}%` : `${item.avgRoi}%`}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                    <span>Muestras: {item.sampleCount}</span>
                    <span>Esperado: {item.expectedHitRate}%</span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* TAB 5: EXPLAINABLE ADJUSTMENT AUDIT LOGS */}
      {activeTab === 'AUDIT_LOGS' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <Clock className="w-5 h-5 text-amber-400" />
              <span>Auditoría de Ajustes Explicables Automáticos</span>
            </h3>
            <p className="text-xs text-slate-400">
              Historial transparente de cada recalibración ejecutada automáticamente por el motor.
            </p>
          </div>

          <div className="space-y-3">
            {report.adjustmentLogs.map((log) => (
              <div key={log.id} className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div className="font-bold text-slate-200 flex items-center space-x-2">
                    <span className="bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded text-[10px] font-mono uppercase">
                      {log.targetType}
                    </span>
                    <span>{log.targetName}</span>
                  </div>

                  <div className="flex items-center space-x-3 font-mono text-[11px]">
                    <span className="text-slate-400">Anterior: {log.previousMultiplier.toFixed(2)}x</span>
                    <span className="font-bold text-emerald-400">Nuevo: {log.newMultiplier.toFixed(2)}x</span>
                  </div>
                </div>

                <p className="text-slate-300 leading-relaxed text-[11px] bg-slate-900/60 p-3 rounded-lg border border-slate-800/80">
                  {log.reason}
                </p>

                <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                  <span>Timestamp: {log.timestamp}</span>
                  <span>Muestras evaluadas: {log.sampleSize}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
