import React, { useState } from 'react';
import { MatchFixture, League } from '../types/index.js';
import { Radar, Filter, Search, Flame, ShieldAlert, Sparkles, Zap, Trophy, ArrowRight, ArrowUpRight } from 'lucide-react';

interface ScannerModuleProps {
  matches: MatchFixture[];
  providerMode?: 'SIMULATED_PRO' | 'FOOTBALL_DATA_API';
  onSelectMatchForAnalysis: (match: MatchFixture) => void;
  onToggleProviderMode?: (mode: 'SIMULATED_PRO' | 'FOOTBALL_DATA_API') => void;
}

export const ScannerModule: React.FC<ScannerModuleProps> = ({ 
  matches, 
  providerMode = 'FOOTBALL_DATA_API',
  onSelectMatchForAnalysis,
  onToggleProviderMode 
}) => {
  const [selectedLeague, setSelectedLeague] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [minOdds, setMinOdds] = useState<number>(1.2);

  const isDemoMode = providerMode === 'SIMULATED_PRO' || matches.some(m => m.dataOrigin === 'SIMULATED');

  const leaguesList: string[] = [
    'ALL',
    'Premier League',
    'La Liga',
    'Serie A',
    'Bundesliga',
    'UEFA Champions League',
    'Brasileirão'
  ];

  const filteredMatches = matches.filter(match => {
    const matchesLeague = selectedLeague === 'ALL' || match.league === selectedLeague;
    const matchesStatus = selectedStatus === 'ALL' || match.status === selectedStatus;
    const matchesQuery = searchQuery === '' ||
      match.homeTeam.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      match.awayTeam.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      match.league.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesOdds = match.odds.homeWin >= minOdds || match.odds.over25 >= minOdds;

    return matchesLeague && matchesStatus && matchesQuery && matchesOdds;
  });

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Active Mode Notice Banner */}
      {isDemoMode ? (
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
                Los partidos mostrados son simulated fixtures únicamente para pruebas del motor predictivo y la interfaz.
              </p>
            </div>
          </div>
          {onToggleProviderMode && (
            <button
              onClick={() => onToggleProviderMode('FOOTBALL_DATA_API')}
              className="px-4 py-2 bg-slate-900 border border-amber-500/30 hover:border-amber-400 text-amber-300 text-xs font-bold rounded-xl transition-all whitespace-nowrap cursor-pointer hover:bg-slate-800"
            >
              🌐 Cambiar a API Real (Football-Data.org)
            </button>
          )}
        </div>
      ) : (
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-3 px-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-bold text-emerald-400">PRODUCCIÓN: FOOTBALL-DATA.ORG API CONECTADA</span>
            <span className="text-slate-400">• Solo se muestran partidos reales obtenidos de la API oficial</span>
          </div>
          {onToggleProviderMode && (
            <button
              onClick={() => onToggleProviderMode('SIMULATED_PRO')}
              className="text-[11px] font-semibold text-slate-400 hover:text-amber-400 underline cursor-pointer"
            >
              ⚡ Activar Modo Demo (Simulado)
            </button>
          )}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight flex items-center space-x-2">
            <Radar className="w-6 h-6 text-emerald-400" />
            <span>Escáner Cuantitativo de Partidos</span>
          </h1>
          <p className="text-slate-400 text-xs">
            Filtra y detecta partidos con discrepancia estadística y alto volumen de goles o valor de cuota.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Data Origin Status Badge */}
          <div className={`text-xs font-bold px-3 py-1.5 rounded-lg border flex items-center gap-1.5 ${
            isDemoMode
              ? 'bg-amber-500/10 text-amber-400 border-amber-500/40'
              : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
          }`}>
            <span className={`w-2 h-2 rounded-full ${
              isDemoMode ? 'bg-amber-400' : 'bg-emerald-400 animate-pulse'
            }`} />
            <span>
              {isDemoMode ? 'MODO DEMO / SIMULACIÓN' : 'REAL API CONNECTED'}
            </span>
          </div>

          <div className="text-xs font-semibold text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg inline-flex items-center space-x-2">
            <span>{filteredMatches.length} partidos filtrados de {matches.length}</span>
          </div>
        </div>
      </div>

      {/* Filter Controls Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search Field */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Buscar equipo o liga..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500/50"
            />
          </div>

          {/* League Dropdown */}
          <div className="relative">
            <select
              value={selectedLeague}
              onChange={(e) => setSelectedLeague(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500/50"
            >
              {leaguesList.map(league => (
                <option key={league} value={league}>{league === 'ALL' ? 'Todas las Ligas' : league}</option>
              ))}
            </select>
          </div>

          {/* Status Dropdown */}
          <div className="relative">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500/50"
            >
              <option value="ALL">Todos los Estados (En Vivo / Próximos)</option>
              <option value="UPCOMING">Próximos Partidos</option>
              <option value="LIVE">En Vivo (En Juego)</option>
            </select>
          </div>

          {/* Min Odds Filter */}
          <div className="flex items-center space-x-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300">
            <span className="text-slate-400 text-[11px] whitespace-nowrap">Cuota Mín:</span>
            <input
              type="range"
              min="1.2"
              max="3.0"
              step="0.1"
              value={minOdds}
              onChange={(e) => setMinOdds(parseFloat(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <span className="font-mono font-bold text-emerald-400">@{minOdds.toFixed(1)}</span>
          </div>
        </div>

        {/* Quick League Filter Chips */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 pt-2 border-t border-slate-800/60">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">Ligas Rápidas:</span>
          {leaguesList.map(league => (
            <button
              key={league}
              onClick={() => setSelectedLeague(league)}
              className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedLeague === league
                  ? 'bg-emerald-500 text-slate-950 shadow-sm shadow-emerald-500/20'
                  : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {league === 'ALL' ? 'Todas' : league}
            </button>
          ))}
        </div>
      </div>

      {/* Scanned Results Grid */}
      {matches.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center space-y-4 shadow-xl">
          <div className="w-16 h-16 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-center mx-auto text-amber-400">
            <Radar className="w-8 h-8 text-amber-400 animate-pulse" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-extrabold text-slate-100">
              No real fixtures available from data provider.
            </h3>
            <p className="text-slate-400 text-xs max-w-lg mx-auto leading-relaxed">
              La API de Football-Data.org no devolvió partidos reales programados o en vivo para la fecha o ligas seleccionadas en este momento.
            </p>
          </div>
          {onToggleProviderMode && (
            <div className="pt-2">
              <button
                onClick={() => onToggleProviderMode('SIMULATED_PRO')}
                className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-md shadow-amber-500/20 cursor-pointer inline-flex items-center space-x-2"
              >
                <span>⚡ Activar Modo Demo / Simulación</span>
              </button>
            </div>
          )}
        </div>
      ) : filteredMatches.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-3">
          <Radar className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-slate-300 font-bold">No se encontraron partidos con los filtros aplicados</h3>
          <p className="text-slate-500 text-xs">Intenta cambiar los filtros de búsqueda o seleccionar una liga diferente.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
          {filteredMatches.map(match => {
            const combinedXG = (match.homeTeam.xGFor + match.awayTeam.xGFor).toFixed(2);
            const isHighGoalRatio = parseFloat(combinedXG) > 3.5;

            return (
              <div
                key={match.id}
                className="bg-slate-900/90 border border-slate-800 hover:border-emerald-500/40 rounded-2xl p-5 space-y-4 transition-all shadow-lg flex flex-col justify-between"
              >
                <div className="space-y-3">
                  {/* Top Bar */}
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
                    <div className="flex items-center space-x-2">
                      <Trophy className="w-3.5 h-3.5 text-amber-400" />
                      <span className="text-xs font-bold text-slate-300">{match.league}</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border uppercase ${
                        match.dataOrigin === 'REAL_API' || match.odds.origin === 'REAL_API'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                      }`}>
                        {match.dataOrigin === 'REAL_API' || match.odds.origin === 'REAL_API' ? 'REAL API' : 'SIMULADO'}
                      </span>
                      {match.dataOrigin === 'REAL_API' || match.odds.origin === 'REAL_API' ? (
                        <span className="text-[9.5px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full flex items-center space-x-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          <span>Evaluable +EV</span>
                        </span>
                      ) : (
                        <span className="text-[9.5px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full">
                          Modo Demo
                        </span>
                      )}
                      {isHighGoalRatio && (
                        <span className="flex items-center space-x-1 text-[10px] font-bold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-full">
                          <Flame className="w-3 h-3 text-amber-400" />
                          <span>Alto xG ({combinedXG})</span>
                        </span>
                      )}
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                        match.status === 'LIVE'
                          ? 'bg-red-500/10 text-red-400 border border-red-500/30 animate-pulse'
                          : 'bg-slate-800 text-slate-300'
                      }`}>
                        {match.status === 'LIVE' ? `MIN ${match.minute}'` : `${match.matchDate} ${match.kickoffTime}`}
                      </span>
                    </div>
                  </div>

                  {/* Teams Matchup View */}
                  <div className="grid grid-cols-7 items-center gap-2 py-1">
                    {/* Home Team */}
                    <div className="col-span-3 space-y-1">
                      <div className="flex items-center space-x-2">
                        <img src={match.homeTeam.logo} alt={match.homeTeam.name} className="w-7 h-7 rounded-full bg-slate-800 object-cover" />
                        <span className="font-extrabold text-slate-100 text-sm truncate">{match.homeTeam.name}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-[11px] text-slate-400">
                        <span>{match.homeTeam.positionLabel || (match.homeTeam.position ? `Posición #${match.homeTeam.position}` : 'Posición no disponible')}</span>
                        <span>•</span>
                        <div className="flex space-x-0.5">
                          {match.homeTeam.recentForm && match.homeTeam.recentForm.length > 0 ? (
                            match.homeTeam.recentForm.slice(-3).map((res, idx) => (
                              <span
                                key={idx}
                                className={`w-4 h-4 rounded text-[9px] font-bold flex items-center justify-center ${
                                  res === 'W' ? 'bg-emerald-500/20 text-emerald-400' : res === 'D' ? 'bg-amber-500/20 text-amber-400' : 'bg-red-500/20 text-red-400'
                                }`}
                              >
                                {res}
                              </span>
                            ))
                          ) : (
                            <span className="text-[10px] text-slate-500 italic">Sin datos</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* VS divider */}
                    <div className="col-span-1 text-center font-black text-xs text-slate-600">
                      VS
                    </div>

                    {/* Away Team */}
                    <div className="col-span-3 space-y-1 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <span className="font-extrabold text-slate-100 text-sm truncate">{match.awayTeam.name}</span>
                        <img src={match.awayTeam.logo} alt={match.awayTeam.name} className="w-7 h-7 rounded-full bg-slate-800 object-cover" />
                      </div>
                      <div className="flex items-center justify-end space-x-2 text-[11px] text-slate-400">
                        <div className="flex space-x-0.5">
                          {match.awayTeam.recentForm && match.awayTeam.recentForm.length > 0 ? (
                            match.awayTeam.recentForm.slice(-3).map((res, idx) => (
                              <span
                                key={idx}
                                className={`w-4 h-4 rounded text-[9px] font-bold flex items-center justify-center ${
                                  res === 'W' ? 'bg-emerald-500/20 text-emerald-400' : res === 'D' ? 'bg-amber-500/20 text-amber-400' : 'bg-red-500/20 text-red-400'
                                }`}
                              >
                                {res}
                              </span>
                            ))
                          ) : (
                            <span className="text-[10px] text-slate-500 italic">Sin datos</span>
                          )}
                        </div>
                        <span>•</span>
                        <span>{match.awayTeam.positionLabel || (match.awayTeam.position ? `Posición #${match.awayTeam.position}` : 'Posición no disponible')}</span>
                      </div>
                    </div>
                  </div>

                  {/* Quantitative Metrics Bar */}
                  <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3 grid grid-cols-3 gap-2 text-center text-xs">
                    <div>
                      <div className="text-[10px] text-slate-500 font-medium">xG Promedio Local</div>
                      <div className="font-mono font-extrabold text-emerald-400 text-sm">{match.homeTeam.xGFor}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 font-medium">xG Combinado</div>
                      <div className="font-mono font-extrabold text-cyan-400 text-sm">{combinedXG}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 font-medium">xG Promedio Visita</div>
                      <div className="font-mono font-extrabold text-emerald-400 text-sm">{match.awayTeam.xGFor}</div>
                    </div>
                  </div>

                  {/* Odds Table */}
                  <div className="grid grid-cols-4 gap-1.5 text-center text-xs font-mono">
                    <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80">
                      <span className="block text-[9px] text-slate-500">1 (Local)</span>
                      <span className="font-bold text-slate-200">@{match.odds.homeWin}</span>
                    </div>
                    <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80">
                      <span className="block text-[9px] text-slate-500">X (Empate)</span>
                      <span className="font-bold text-slate-200">@{match.odds.draw}</span>
                    </div>
                    <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80">
                      <span className="block text-[9px] text-slate-500">2 (Visitante)</span>
                      <span className="font-bold text-slate-200">@{match.odds.awayWin}</span>
                    </div>
                    <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80">
                      <span className="block text-[9px] text-slate-500">Over 2.5</span>
                      <span className="font-bold text-cyan-400">@{match.odds.over25}</span>
                    </div>
                  </div>
                </div>

                {/* Analysis Action Button */}
                <button
                  onClick={() => onSelectMatchForAnalysis(match)}
                  className="w-full mt-4 flex items-center justify-center space-x-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2.5 rounded-xl transition-all shadow-md shadow-emerald-500/20 cursor-pointer"
                >
                  <Zap className="w-4 h-4 fill-slate-950" />
                  <span>Procesar en Motor IA ModuBet</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
