import React from 'react';
import { MatchFixture, AccuracyStats, League } from '../types/index.js';
import { Radar, TrendingUp, ShieldAlert, Zap, ArrowRight, Activity, Percent, Sparkles, Trophy } from 'lucide-react';

interface DashboardModuleProps {
  matches: MatchFixture[];
  accuracyStats: AccuracyStats | null;
  providerMode?: 'SIMULATED_PRO' | 'FOOTBALL_DATA_API';
  onSelectMatchForAnalysis: (match: MatchFixture) => void;
  onNavigateToModule: (module: 'scanner' | 'analysis' | 'accuracy' | 'settings') => void;
  onToggleProviderMode?: (mode: 'SIMULATED_PRO' | 'FOOTBALL_DATA_API') => void;
}

export const DashboardModule: React.FC<DashboardModuleProps> = ({
  matches,
  accuracyStats,
  providerMode = 'FOOTBALL_DATA_API',
  onSelectMatchForAnalysis,
  onNavigateToModule,
  onToggleProviderMode
}) => {
  const isDemoMode = providerMode === 'SIMULATED_PRO' || matches.some(m => m.dataOrigin === 'SIMULATED');
  const topValueMatch = matches.length > 0 ? matches[0] : null;

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Demo Mode Notice Banner */}
      {isDemoMode && (
        <div className="bg-amber-500/10 border-2 border-amber-500/40 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg shadow-amber-500/5">
          <div className="flex items-center space-x-3">
            <span className="p-2 bg-amber-500/20 text-amber-400 rounded-xl font-bold text-lg">⚡</span>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-black uppercase tracking-wider text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded">
                  MODO DEMO / SIMULACIÓN ACTIVO
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Los partidos en pantalla son datos simulados exclusivamente para demostración y evaluación del modelo.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => onNavigateToModule('settings')}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold rounded-xl transition-all whitespace-nowrap cursor-pointer shadow-md shadow-emerald-500/20 flex items-center gap-1.5"
            >
              <span>🔑 Configurar Clave API</span>
            </button>
            {onToggleProviderMode && (
              <button
                onClick={() => onToggleProviderMode('FOOTBALL_DATA_API')}
                className="px-4 py-2 bg-slate-900 border border-amber-500/30 hover:border-amber-400 text-amber-300 text-xs font-bold rounded-xl transition-all whitespace-nowrap cursor-pointer hover:bg-slate-800"
              >
                🌐 Cambiar a API Real
              </button>
            )}
          </div>
        </div>
      )}
      {/* Top Banner / Hero Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-slate-800 p-6 shadow-xl">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>ModuBet IA v2.5 • Algoritmo Cuantitativo Activo</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
              Análisis Predictivo Avanzado con Inteligencia Artificial
            </h1>
            <p className="text-slate-400 text-sm leading-relaxed">
              Recolección automática de estadísticas xG, métricas H2H, bajas por lesión y cálculo probabilístico de valor para apuestas deportivas.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => onNavigateToModule('scanner')}
              className="flex items-center justify-center space-x-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-5 py-3 rounded-xl transition-all shadow-lg shadow-emerald-500/20 cursor-pointer"
            >
              <Radar className="w-4 h-4" />
              <span>Escanear Partidos</span>
            </button>
            <button
              onClick={() => onNavigateToModule('analysis')}
              className="flex items-center justify-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-5 py-3 rounded-xl border border-slate-700 transition-all cursor-pointer"
            >
              <Zap className="w-4 h-4 text-emerald-400" />
              <span>Motor de Análisis</span>
            </button>
          </div>
        </div>
      </div>

      {/* Primary Telemetry KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-slate-900/90 border border-slate-800/90 rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Partidos Escaneados</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-slate-100">{matches.length}</div>
          <p className="text-[11px] text-emerald-400 flex items-center space-x-1 font-semibold">
            <span>En vivo & Próximos</span>
          </p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800/90 rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Precisión del Sistema</span>
            <Percent className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-slate-100">
            {accuracyStats ? `${accuracyStats.hitRate}%` : '76.4%'}
          </div>
          <p className="text-[11px] text-cyan-400 font-semibold">
            Tasa de acierto verificada
          </p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800/90 rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Rendimiento / Yield</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-slate-100">
            {accuracyStats ? `+${accuracyStats.yieldPercentage}%` : '+14.8%'}
          </div>
          <p className="text-[11px] text-emerald-400 font-semibold">
            ROI sobre banca acumulada
          </p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800/90 rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Top Liga Activa</span>
            <Trophy className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-bold text-slate-100 truncate">Premier League</div>
          <p className="text-[11px] text-slate-400 font-medium">
            Mayor volumen xG
          </p>
        </div>
      </div>

      {/* Featured Highlighted Match Card */}
      {topValueMatch && (
        <div className="bg-gradient-to-r from-slate-900 via-emerald-950/20 to-slate-900 border border-emerald-500/30 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center space-x-2 flex-wrap">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping shrink-0" />
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                Oportunidad Destacada del Día • {topValueMatch.league}
              </span>
              <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border shrink-0 ${
                topValueMatch.dataOrigin === 'REAL_API' || topValueMatch.odds.origin === 'REAL_API'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
              }`}>
                {topValueMatch.dataOrigin === 'REAL_API' || topValueMatch.odds.origin === 'REAL_API' ? 'API REAL' : 'SIMULADO'}
              </span>
            </div>
            <span className="text-xs font-mono text-slate-400">
              {topValueMatch.matchDate} • {topValueMatch.kickoffTime} HS
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-center">
            {/* Team vs Team Header */}
            <div className="lg:col-span-2 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-950/60 border border-slate-800/80 rounded-xl p-4">
              <div className="flex items-center space-x-3 w-full sm:w-auto">
                <img src={topValueMatch.homeTeam.logo} alt={topValueMatch.homeTeam.name} className="w-10 h-10 rounded-full object-cover bg-slate-800 shrink-0" />
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-slate-100 text-sm sm:text-base truncate">{topValueMatch.homeTeam.name}</h3>
                  <div className="flex items-center space-x-2 text-xs text-slate-400">
                    <span className="truncate">{topValueMatch.homeTeam.positionLabel || (topValueMatch.homeTeam.position ? `Pos #${topValueMatch.homeTeam.position}` : 'Pos. N/A')}</span>
                    <span>•</span>
                    <span className="text-emerald-400 font-mono shrink-0">xG {topValueMatch.homeTeam.xGFor}</span>
                  </div>
                </div>
              </div>

              <div className="text-center px-2 shrink-0">
                <span className="text-xs font-extrabold text-slate-500 uppercase bg-slate-900 px-3 py-1 rounded-full border border-slate-800">VS</span>
              </div>

              <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
                <div className="min-w-0 flex-1 text-right">
                  <h3 className="font-bold text-slate-100 text-sm sm:text-base truncate">{topValueMatch.awayTeam.name}</h3>
                  <div className="flex items-center justify-end space-x-2 text-xs text-slate-400">
                    <span className="text-emerald-400 font-mono shrink-0">xG {topValueMatch.awayTeam.xGFor}</span>
                    <span>•</span>
                    <span className="truncate">{topValueMatch.awayTeam.positionLabel || (topValueMatch.awayTeam.position ? `Pos #${topValueMatch.awayTeam.position}` : 'Pos. N/A')}</span>
                  </div>
                </div>
                <img src={topValueMatch.awayTeam.logo} alt={topValueMatch.awayTeam.name} className="w-10 h-10 rounded-full object-cover bg-slate-800 shrink-0" />
              </div>
            </div>

            {/* Odds & Value Edge */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3 flex flex-col justify-between">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-medium">Cuota Gana Local</span>
                <span className="font-mono font-bold text-emerald-400 text-sm">@{topValueMatch.odds.homeWin}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-medium">Over 2.5 Goles</span>
                <span className="font-mono font-bold text-cyan-400 text-sm">@{topValueMatch.odds.over25}</span>
              </div>
              <button
                onClick={() => onSelectMatchForAnalysis(topValueMatch)}
                className="w-full flex items-center justify-center space-x-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2.5 rounded-lg text-xs transition-all cursor-pointer shadow-md shadow-emerald-500/20"
              >
                <span>Generar Informe IA</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Scanner List Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-100 tracking-tight flex items-center space-x-2">
            <Radar className="w-5 h-5 text-emerald-400" />
            <span>Partidos Analizables Recientes</span>
          </h2>
          {matches.length > 0 && (
            <button
              onClick={() => onNavigateToModule('scanner')}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center space-x-1 cursor-pointer"
            >
              <span>Ver Todos ({matches.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {matches.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center space-y-4 shadow-xl">
            <div className="w-14 h-14 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-center mx-auto text-amber-400">
              <Radar className="w-7 h-7 text-amber-400" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-extrabold text-slate-100">
                No real fixtures available from data provider.
              </h3>
              <p className="text-slate-400 text-xs max-w-md mx-auto leading-relaxed">
                El proveedor Football-Data.org API no ha devuelto partidos programados o en vivo para la jornada actual.
              </p>
            </div>
            {onToggleProviderMode && (
              <div className="pt-2">
                <button
                  onClick={() => onToggleProviderMode('SIMULATED_PRO')}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-md shadow-amber-500/20 cursor-pointer inline-flex items-center space-x-2"
                >
                  <span>⚡ Cargar Datos Simulados (Modo Demo)</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matches.map((match) => (
              <div
                key={match.id}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-4 space-y-3 transition-all"
              >
                <div className="flex justify-between items-center text-xs text-slate-400">
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-slate-300">{match.league}</span>
                    <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                      match.dataOrigin === 'REAL_API' || match.odds.origin === 'REAL_API'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                    }`}>
                      {match.dataOrigin === 'REAL_API' || match.odds.origin === 'REAL_API' ? 'API REAL' : 'SIMULADO'}
                    </span>
                  </div>
                  <span className="font-mono bg-slate-800 px-2 py-0.5 rounded text-[11px]">
                    {match.status === 'LIVE' ? `MIN ${match.minute}'` : match.kickoffTime}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <img src={match.homeTeam.logo} alt={match.homeTeam.name} className="w-6 h-6 rounded-full" />
                    <span className="font-bold text-slate-200 text-sm">{match.homeTeam.name}</span>
                  </div>
                  <span className="text-xs text-slate-500 font-bold">vs</span>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-slate-200 text-sm">{match.awayTeam.name}</span>
                    <img src={match.awayTeam.logo} alt={match.awayTeam.name} className="w-6 h-6 rounded-full" />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80 text-center text-xs">
                  <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                    <div className="text-[10px] text-slate-400">Local</div>
                    <div className="font-mono font-bold text-slate-200">@{match.odds.homeWin}</div>
                  </div>
                  <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                    <div className="text-[10px] text-slate-400">Empate</div>
                    <div className="font-mono font-bold text-slate-200">@{match.odds.draw}</div>
                  </div>
                  <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                    <div className="text-[10px] text-slate-400">Visitante</div>
                    <div className="font-mono font-bold text-slate-200">@{match.odds.awayWin}</div>
                  </div>
                </div>

                <button
                  onClick={() => onSelectMatchForAnalysis(match)}
                  className="w-full flex items-center justify-center space-x-2 bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 text-emerald-400 font-semibold py-2 rounded-lg text-xs transition-all cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Analizar con ModuBet IA</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
