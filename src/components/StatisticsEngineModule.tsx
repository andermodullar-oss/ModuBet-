import React, { useState } from 'react';
import { MatchFixture, TeamStats } from '../types/index.js';
import { BarChart3, Shield, Zap, Target, Flame, Activity, History, ArrowRight } from 'lucide-react';

interface StatisticsEngineModuleProps {
  matches: MatchFixture[];
}

export const StatisticsEngineModule: React.FC<StatisticsEngineModuleProps> = ({ matches }) => {
  const [selectedMatchId, setSelectedMatchId] = useState<string>(matches.length > 0 ? matches[0].id : '');
  const activeMatch = matches.find(m => m.id === selectedMatchId) || (matches.length > 0 ? matches[0] : null);

  if (!activeMatch) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-xs">
        No hay datos de partidos disponibles para análisis estadístico.
      </div>
    );
  }

  const { homeTeam, awayTeam, headToHead } = activeMatch;

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight flex items-center space-x-2">
            <BarChart3 className="w-6 h-6 text-emerald-400" />
            <span>Motor de Estadísticas & Comparativa H2H</span>
          </h1>
          <p className="text-slate-400 text-xs">
            Métricas cuantitativas profundas: xG, porcentaje de arcos en cero, volumen de remates y disciplina.
          </p>
        </div>
      </div>

      {/* Match Selector Dropdown */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <label className="text-xs font-bold text-slate-300 uppercase tracking-wider whitespace-nowrap">
          Seleccionar Comparativa:
        </label>
        <select
          value={selectedMatchId}
          onChange={(e) => setSelectedMatchId(e.target.value)}
          className="w-full sm:w-auto flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs font-bold text-slate-200 focus:outline-none focus:border-emerald-500/50"
        >
          {matches.map(m => (
            <option key={m.id} value={m.id}>
              [{m.league}] {m.homeTeam.name} vs {m.awayTeam.name}
            </option>
          ))}
        </select>
      </div>

      {/* Teams Head-to-Head Visual Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          {/* Home Team */}
          <div className="flex items-center space-x-4">
            <img src={homeTeam.logo} alt={homeTeam.name} className="w-14 h-14 rounded-full bg-slate-800 object-cover" />
            <div>
              <h2 className="text-xl font-extrabold text-slate-100">{homeTeam.name}</h2>
              <div className="text-xs text-slate-400 flex items-center space-x-2">
                <span>{homeTeam.positionLabel || (homeTeam.position ? `Posición #${homeTeam.position}` : 'Posición no disponible')}</span>
                <span>•</span>
                <span>{homeTeam.wins}V - {homeTeam.draws}E - {homeTeam.losses}D</span>
              </div>
            </div>
          </div>

          {/* VS & League Badge */}
          <div className="text-center space-y-1">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">{activeMatch.league}</span>
            <div className="text-2xl font-black text-slate-600">VS</div>
            <span className="text-[11px] font-mono text-slate-400">{activeMatch.matchDate}</span>
          </div>

          {/* Away Team */}
          <div className="flex items-center space-x-4 justify-end text-right">
            <div>
              <h2 className="text-xl font-extrabold text-slate-100">{awayTeam.name}</h2>
              <div className="text-xs text-slate-400 flex items-center justify-end space-x-2">
                <span>{awayTeam.wins}V - {awayTeam.draws}E - {awayTeam.losses}D</span>
                <span>•</span>
                <span>{awayTeam.positionLabel || (awayTeam.position ? `Posición #${awayTeam.position}` : 'Posición no disponible')}</span>
              </div>
            </div>
            <img src={awayTeam.logo} alt={awayTeam.name} className="w-14 h-14 rounded-full bg-slate-800 object-cover" />
          </div>
        </div>
      </div>

      {/* Deep Metrics Comparison Bars */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
        <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider flex items-center space-x-2">
          <Activity className="w-4 h-4 text-emerald-400" />
          <span>Métricas Cuantitativas Frente a Frente</span>
        </h3>

        <div className="space-y-4">
          {/* Expected Goals (xG) */}
          <StatComparisonRow
            label="xG Esperado a Favor (Promedio por Partido)"
            homeVal={homeTeam.xGFor}
            awayVal={awayTeam.xGFor}
            unit=""
            highlight="max"
          />

          {/* Expected Goals Against (xGA) */}
          <StatComparisonRow
            label="xGA Concedido (Defensivo)"
            homeVal={homeTeam.xGAgainst}
            awayVal={awayTeam.xGAgainst}
            unit=""
            highlight="min"
          />

          {/* Average Possession */}
          <StatComparisonRow
            label="Posesión Promedio (%)"
            homeVal={homeTeam.avgPossession}
            awayVal={awayTeam.avgPossession}
            unit="%"
            highlight="max"
          />

          {/* Shots on Target */}
          <StatComparisonRow
            label="Tiros al Arco por Partido"
            homeVal={homeTeam.avgShotsOnTarget}
            awayVal={awayTeam.avgShotsOnTarget}
            unit=""
            highlight="max"
          />

          {/* Clean Sheet Rate */}
          <StatComparisonRow
            label="Tasa de Valla Invicta / Arco en Cero"
            homeVal={homeTeam.cleanSheetRate}
            awayVal={awayTeam.cleanSheetRate}
            unit="%"
            highlight="max"
          />

          {/* Corners Average */}
          <StatComparisonRow
            label="Córneres Promedio"
            homeVal={homeTeam.avgCorners}
            awayVal={awayTeam.avgCorners}
            unit=""
            highlight="max"
          />

          {/* Cards Average */}
          <StatComparisonRow
            label="Tarjetas Promedio"
            homeVal={homeTeam.avgCards}
            awayVal={awayTeam.avgCards}
            unit=""
            highlight="min"
          />
        </div>
      </div>

      {/* Head-to-Head History Timeline */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider flex items-center space-x-2">
          <History className="w-4 h-4 text-cyan-400" />
          <span>Historial de Enfrentamientos Directos (H2H)</span>
        </h3>

        <div className="space-y-2">
          {headToHead.length === 0 ? (
            <p className="text-xs text-slate-500">Sin historial registrado recientemente.</p>
          ) : (
            headToHead.map((h2h, idx) => (
              <div key={idx} className="bg-slate-950 border border-slate-800 p-3.5 rounded-xl flex items-center justify-between text-xs">
                <span className="font-mono text-slate-400">{h2h.date}</span>
                <div className="flex items-center space-x-3 font-bold text-slate-200">
                  <span>{h2h.homeTeam}</span>
                  <span className="bg-slate-900 border border-slate-700 px-3 py-1 rounded-md text-emerald-400 font-mono">
                    {h2h.homeScore} - {h2h.awayScore}
                  </span>
                  <span>{h2h.awayTeam}</span>
                </div>
                <span className="text-[11px] text-slate-500 font-medium">{h2h.competition}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

// Helper Bar Comparison Sub-component
const StatComparisonRow: React.FC<{
  label: string;
  homeVal: number;
  awayVal: number;
  unit: string;
  highlight: 'max' | 'min';
}> = ({ label, homeVal, awayVal, unit, highlight }) => {
  const total = homeVal + awayVal || 1;
  const homePct = Math.round((homeVal / total) * 100);
  const awayPct = 100 - homePct;

  const isHomeWinner = highlight === 'max' ? homeVal >= awayVal : homeVal <= awayVal;

  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center text-xs">
        <span className={`font-mono font-bold ${isHomeWinner ? 'text-emerald-400' : 'text-slate-400'}`}>
          {homeVal}{unit}
        </span>
        <span className="text-slate-300 font-medium text-[11px] text-center">{label}</span>
        <span className={`font-mono font-bold ${!isHomeWinner ? 'text-emerald-400' : 'text-slate-400'}`}>
          {awayVal}{unit}
        </span>
      </div>
      <div className="h-2.5 w-full bg-slate-950 rounded-full overflow-hidden flex">
        <div style={{ width: `${homePct}%` }} className={`h-full ${isHomeWinner ? 'bg-emerald-500' : 'bg-slate-700'}`} />
        <div style={{ width: `${awayPct}%` }} className={`h-full ${!isHomeWinner ? 'bg-emerald-500' : 'bg-slate-700'}`} />
      </div>
    </div>
  );
};
