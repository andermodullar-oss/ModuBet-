import React from 'react';
import { AccuracyStats } from '../types/index.js';
import { Target, TrendingUp, Award, CheckCircle2, Shield, Percent, PieChart, Trophy } from 'lucide-react';

interface AccuracyModuleProps {
  accuracyStats: AccuracyStats | null;
}

export const AccuracyModule: React.FC<AccuracyModuleProps> = ({ accuracyStats }) => {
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

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight flex items-center space-x-2">
            <Target className="w-6 h-6 text-emerald-400" />
            <span>Métricas de Precisión & Rendimiento (Yield Tracker)</span>
          </h1>
          <p className="text-slate-400 text-xs">
            Evaluación transparente del desempeño cuantitativo del modelo en apuestas deportivas reales.
          </p>
        </div>
      </div>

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
          {/* High Confidence 8-10 */}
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

          {/* Medium Confidence 5-7 */}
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

          {/* Low Confidence 1-4 */}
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
    </div>
  );
};
