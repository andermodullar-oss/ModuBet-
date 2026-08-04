import React, { useState, useMemo } from 'react';
import { MatchFixture, League, ScannerSettings, BettingMarketType, ExplainableDecisionReport } from '../types/index.js';
import { 
  Radar, 
  Filter, 
  Search, 
  Flame, 
  ShieldAlert, 
  Sparkles, 
  Zap, 
  Trophy, 
  ArrowRight, 
  ArrowUpRight,
  SlidersHorizontal,
  TrendingUp,
  Target,
  Layers,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Brain
} from 'lucide-react';
import { GlobalOpportunityScanner, DEFAULT_SCANNER_SETTINGS, ScannedOpportunity } from '../services/GlobalOpportunityScanner.js';
import { ExplainableReportView } from './ExplainableReportView.js';

interface ScannerModuleProps {
  matches: MatchFixture[];
  providerMode?: 'SIMULATED_PRO' | 'FOOTBALL_DATA_API';
  onSelectMatchForAnalysis: (match: MatchFixture) => void;
  onToggleProviderMode?: (mode: 'SIMULATED_PRO' | 'FOOTBALL_DATA_API') => void;
}

const ALL_MARKET_OPTIONS: { type: BettingMarketType; label: string; cat: string }[] = [
  { type: 'RESULT_1X2', label: 'Resultado 1X2', cat: 'RESULTADO' },
  { type: 'GOALS_OVER_UNDER', label: 'Líneas de Goles (Over/Under)', cat: 'GOLES' },
  { type: 'BTTS', label: 'Ambos Equipos Anotan (BTTS)', cat: 'AMBOS MARCAN' },
  { type: 'DOUBLE_CHANCE', label: 'Doble Oportunidad (1X / X2)', cat: 'RESULTADO' },
  { type: 'DRAW_NO_BET', label: 'Apuesta Sin Empate (DNB)', cat: 'RESULTADO' },
  { type: 'HANDICAP', label: 'Hándicap Asiático', cat: 'HANDICAP' },
  { type: 'CORNERS', label: 'Córneres (Pluggable)', cat: 'CORNERES' },
  { type: 'CARDS', label: 'Tarjetas (Pluggable)', cat: 'TARJETAS' }
];

const ALL_COMPETITION_OPTIONS: League[] = [
  'Premier League',
  'La Liga',
  'Serie A',
  'Bundesliga',
  'Ligue 1',
  'UEFA Champions League',
  'Brasileirão',
  'Copa Libertadores'
];

export const ScannerModule: React.FC<ScannerModuleProps> = ({ 
  matches, 
  providerMode = 'FOOTBALL_DATA_API',
  onSelectMatchForAnalysis,
  onToggleProviderMode 
}) => {
  const [viewMode, setViewMode] = useState<'GLOBAL_SCANNER' | 'FIXTURE_LIST'>('GLOBAL_SCANNER');
  const [showSettingsPanel, setShowSettingsPanel] = useState<boolean>(false);
  const [showRejectedOps, setShowRejectedOps] = useState<boolean>(false);
  const [selectedReportForModal, setSelectedReportForModal] = useState<ExplainableDecisionReport | null>(null);
  
  // Configurable Scanner Settings State
  const [scannerSettings, setScannerSettings] = useState<ScannerSettings>({
    ...DEFAULT_SCANNER_SETTINGS
  });

  // Basic filters for Fixture List view
  const [selectedLeague, setSelectedLeague] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [minOdds, setMinOdds] = useState<number>(1.2);

  const isDemoMode = providerMode === 'SIMULATED_PRO' || matches.some(m => m.dataOrigin === 'SIMULATED');

  // Run Global Opportunity Scanner across all fixtures & markets
  const scanResults = useMemo(() => {
    return GlobalOpportunityScanner.scan(matches, scannerSettings);
  }, [matches, scannerSettings]);

  // Filter scanned opportunities by search query or league if selected
  const filteredApprovedOps = useMemo(() => {
    return scanResults.approvedOpportunities.filter(op => {
      const matchesLeague = selectedLeague === 'ALL' || op.match.league === selectedLeague;
      const matchesQuery = searchQuery === '' ||
        op.match.homeTeam.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        op.match.awayTeam.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        op.opportunity.marketName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        op.match.league.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesLeague && matchesQuery;
    });
  }, [scanResults.approvedOpportunities, selectedLeague, searchQuery]);

  const filteredRejectedOps = useMemo(() => {
    return scanResults.rejectedOpportunities.filter(op => {
      const matchesLeague = selectedLeague === 'ALL' || op.match.league === selectedLeague;
      const matchesQuery = searchQuery === '' ||
        op.match.homeTeam.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        op.match.awayTeam.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        op.opportunity.marketName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        op.match.league.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesLeague && matchesQuery;
    });
  }, [scanResults.rejectedOpportunities, selectedLeague, searchQuery]);

  // Fixture list view filtering
  const filteredMatches = useMemo(() => {
    return matches.filter(match => {
      const matchesLeague = selectedLeague === 'ALL' || match.league === selectedLeague;
      const matchesStatus = selectedStatus === 'ALL' || match.status === selectedStatus;
      const matchesQuery = searchQuery === '' ||
        match.homeTeam.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        match.awayTeam.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        match.league.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesOdds = match.odds.homeWin >= minOdds || match.odds.over25 >= minOdds;

      return matchesLeague && matchesStatus && matchesQuery && matchesOdds;
    });
  }, [matches, selectedLeague, selectedStatus, searchQuery, minOdds]);

  const toggleMarket = (marketType: BettingMarketType) => {
    setScannerSettings(prev => {
      const exists = prev.enabledBettingMarkets.includes(marketType);
      const nextMarkets = exists
        ? prev.enabledBettingMarkets.filter(m => m !== marketType)
        : [...prev.enabledBettingMarkets, marketType];
      return { ...prev, enabledBettingMarkets: nextMarkets };
    });
  };

  const toggleCompetition = (league: League) => {
    setScannerSettings(prev => {
      const exists = prev.enabledCompetitions.includes(league);
      const nextLeagues = exists
        ? prev.enabledCompetitions.filter(l => l !== league)
        : [...prev.enabledCompetitions, league];
      return { ...prev, enabledCompetitions: nextLeagues };
    });
  };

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
            <span className="text-slate-400">• Cuotas reales y análisis multi-mercado en tiempo real</span>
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

      {/* Header & Main Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight flex items-center space-x-2">
            <Radar className="w-7 h-7 text-emerald-400 animate-pulse" />
            <span>Escáner Global de Oportunidades +EV</span>
          </h1>
          <p className="text-slate-400 text-xs mt-0.5">
            Motor Cuantitativo Multi-Mercado: Escanea todas las ligas y mercados de apuestas sin sesgo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Mode Selector Tabs */}
          <div className="bg-slate-900 border border-slate-800 p-1 rounded-xl flex space-x-1">
            <button
              onClick={() => setViewMode('GLOBAL_SCANNER')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer ${
                viewMode === 'GLOBAL_SCANNER'
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Target className="w-3.5 h-3.5" />
              <span>Oportunidades +EV ({scanResults.approvedOpportunities.length})</span>
            </button>

            <button
              onClick={() => setViewMode('FIXTURE_LIST')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer ${
                viewMode === 'FIXTURE_LIST'
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Partidos por Liga ({matches.length})</span>
            </button>
          </div>

          {/* Settings Configurator Button */}
          <button
            onClick={() => setShowSettingsPanel(!showSettingsPanel)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all flex items-center space-x-1.5 cursor-pointer ${
              showSettingsPanel
                ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4 text-cyan-400" />
            <span>Ajustes del Escáner</span>
            {showSettingsPanel ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* PHASE 9: TODAY'S OPPORTUNITY QUALITY & CAPITAL PRESERVATION BANNER */}
      {scanResults.dailySlateReport && (
        <div className={`p-4 rounded-2xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg ${
          scanResults.dailySlateReport.slateQuality === 'AVOID_TODAY'
            ? 'bg-rose-500/10 border-rose-500/40 text-rose-300'
            : scanResults.dailySlateReport.slateQuality === 'WEAK'
            ? 'bg-amber-500/10 border-amber-500/40 text-amber-300'
            : 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
        }`}>
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-800 shrink-0 mt-0.5">
              <ShieldAlert className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider">
                  Calidad de la Jornada (No Bet Intelligence): <strong>{scanResults.dailySlateReport.slateQuality}</strong>
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-900/60 border border-slate-800">
                  Score No Bet Promedio: {scanResults.dailySlateReport.averageNoBetScore}/100
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                {scanResults.dailySlateReport.capitalPreservationRecommendation}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
            <div className="text-right text-xs">
              <span className="block text-slate-400 text-[10px]">Partidos Evaluados</span>
              <span className="font-bold text-slate-200">
                {scanResults.dailySlateReport.approvedMatchesCount} Aprobados / {scanResults.dailySlateReport.noBetMatchesCount} No Bet
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Configurable Scanner Settings Drawer */}
      {showSettingsPanel && (
        <div className="bg-slate-900/95 border-2 border-cyan-500/40 rounded-2xl p-5 space-y-5 shadow-2xl animate-in fade-in duration-200">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center space-x-2">
              <SlidersHorizontal className="w-5 h-5 text-cyan-400" />
              <h3 className="text-sm font-extrabold text-slate-100 uppercase tracking-wider">
                Configuración del Pipeline de Escaneo (Scanner Settings)
              </h3>
            </div>
            <button
              onClick={() => setScannerSettings({ ...DEFAULT_SCANNER_SETTINGS })}
              className="text-[11px] text-cyan-400 hover:underline font-semibold cursor-pointer"
            >
              Restablecer Valores Predeterminados
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-xs">
            {/* 1. Enabled Betting Markets */}
            <div className="space-y-2.5 bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <span className="font-bold text-slate-200 block text-xs flex items-center justify-between">
                <span>Mercados Habilitados ({scannerSettings.enabledBettingMarkets.length})</span>
                <span className="text-[10px] text-slate-500 font-normal">Motores Modularizados</span>
              </span>
              <div className="grid grid-cols-1 gap-1.5 max-h-48 overflow-y-auto pr-1">
                {ALL_MARKET_OPTIONS.map(m => {
                  const isChecked = scannerSettings.enabledBettingMarkets.includes(m.type);
                  return (
                    <button
                      key={m.type}
                      type="button"
                      onClick={() => toggleMarket(m.type)}
                      className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer ${
                        isChecked
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : 'bg-slate-900 border-slate-800/80 text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      <span>{m.label}</span>
                      <span className={`text-[9.5px] font-mono px-1.5 py-0.2 rounded ${
                        isChecked ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'
                      }`}>
                        {m.cat}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Enabled Competitions */}
            <div className="space-y-2.5 bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <span className="font-bold text-slate-200 block text-xs flex items-center justify-between">
                <span>Ligas y Competiciones ({scannerSettings.enabledCompetitions.length})</span>
                <span className="text-[10px] text-slate-500 font-normal">Filtro de Ligas</span>
              </span>
              <div className="grid grid-cols-1 gap-1.5 max-h-48 overflow-y-auto pr-1">
                {ALL_COMPETITION_OPTIONS.map(comp => {
                  const isChecked = scannerSettings.enabledCompetitions.includes(comp);
                  return (
                    <button
                      key={comp}
                      type="button"
                      onClick={() => toggleCompetition(comp)}
                      className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer ${
                        isChecked
                          ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                          : 'bg-slate-900 border-slate-800/80 text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      <span>{comp}</span>
                      {isChecked && <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Threshold Sliders & Risk Mode */}
            <div className="space-y-3 bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <span className="font-bold text-slate-200 block text-xs">Thresholds & Filtros Cuantitativos</span>

              {/* Min EV */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-slate-300">
                  <span>EV Mínimo (+EV):</span>
                  <span className="font-mono font-bold text-emerald-400">+{scannerSettings.minEV}% EV</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  step="0.5"
                  value={scannerSettings.minEV}
                  onChange={(e) => setScannerSettings({ ...scannerSettings, minEV: parseFloat(e.target.value) })}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              {/* Min Confidence */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-slate-300">
                  <span>Confianza Modelo Mínima:</span>
                  <span className="font-mono font-bold text-cyan-400">{scannerSettings.minConfidence}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="90"
                  step="5"
                  value={scannerSettings.minConfidence}
                  onChange={(e) => setScannerSettings({ ...scannerSettings, minConfidence: parseInt(e.target.value) })}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
              </div>

              {/* Min DQI */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-slate-300">
                  <span>Data Quality Index (DQI) Mínimo:</span>
                  <span className="font-mono font-bold text-amber-400">{scannerSettings.minDQI}/100</span>
                </div>
                <input
                  type="range"
                  min="30"
                  max="80"
                  step="5"
                  value={scannerSettings.minDQI}
                  onChange={(e) => setScannerSettings({ ...scannerSettings, minDQI: parseInt(e.target.value) })}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              {/* Odds Range */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <span className="text-[10px] text-slate-400 block">Cuota Mín:</span>
                  <input
                    type="number"
                    step="0.05"
                    min="1.05"
                    max="3.00"
                    value={scannerSettings.minOdds}
                    onChange={(e) => setScannerSettings({ ...scannerSettings, minOdds: parseFloat(e.target.value) || 1.1 })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-xs font-mono text-emerald-400"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Cuota Máx:</span>
                  <input
                    type="number"
                    step="0.2"
                    min="2.00"
                    max="15.00"
                    value={scannerSettings.maxOdds}
                    onChange={(e) => setScannerSettings({ ...scannerSettings, maxOdds: parseFloat(e.target.value) || 10.0 })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-xs font-mono text-emerald-400"
                  />
                </div>
              </div>

              {/* Risk Mode Selector */}
              <div className="pt-1">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block mb-1">Perfil de Riesgo</span>
                <div className="grid grid-cols-3 gap-1">
                  {(['CONSERVADOR', 'BALANCEADO', 'AGRESIVO'] as const).map(mode => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setScannerSettings({ ...scannerSettings, riskMode: mode })}
                      className={`py-1 text-[10px] font-bold rounded-lg border transition-all cursor-pointer ${
                        scannerSettings.riskMode === mode
                          ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {/* Max Displayed Opportunities & Elite Mode */}
              <div className="pt-2 border-t border-slate-800/80 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-300 font-semibold">Máx Oportunidades:</span>
                  <select
                    value={scannerSettings.maxDisplayedOps || 10}
                    onChange={(e) => setScannerSettings({ ...scannerSettings, maxDisplayedOps: parseInt(e.target.value) })}
                    className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-xs font-mono text-emerald-400 focus:outline-none"
                  >
                    <option value={3}>Top 3 Oportunidades</option>
                    <option value={5}>Top 5 Oportunidades</option>
                    <option value={10}>Top 10 Oportunidades (Default)</option>
                    <option value={15}>Top 15 Oportunidades</option>
                    <option value={20}>Top 20 Oportunidades</option>
                  </select>
                </div>

                {/* Elite Mode Toggle */}
                <button
                  type="button"
                  onClick={() => setScannerSettings({ ...scannerSettings, eliteMode: !scannerSettings.eliteMode })}
                  className={`w-full py-2 px-3 rounded-xl border text-xs font-black transition-all flex items-center justify-between cursor-pointer ${
                    scannerSettings.eliteMode
                      ? 'bg-gradient-to-r from-amber-500/20 via-emerald-500/20 to-cyan-500/20 border-amber-400 text-amber-300 shadow-lg shadow-amber-500/10'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <Sparkles className={`w-4 h-4 ${scannerSettings.eliteMode ? 'text-amber-400 animate-pulse' : 'text-slate-500'}`} />
                    <span>Modo Élite (Filtro Supremo)</span>
                  </div>
                  <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded font-bold ${
                    scannerSettings.eliteMode ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {scannerSettings.eliteMode ? 'ACTIVO (Conf 85% • DQI 80 • EV 5%)' : 'DESACTIVADO'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Global Pipeline Telemetry Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
        <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/80">
          <span className="text-[10px] text-slate-500 uppercase font-semibold block">Partidos Escaneados</span>
          <span className="text-lg font-mono font-extrabold text-slate-200">{scanResults.totalFixturesScanned}</span>
        </div>
        <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/80">
          <span className="text-[10px] text-slate-500 uppercase font-semibold block">Mercados Evaluados</span>
          <span className="text-lg font-mono font-extrabold text-cyan-400">{scanResults.totalMarketsScanned}</span>
        </div>
        <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/80">
          <span className="text-[10px] text-slate-500 uppercase font-semibold block">Oportunidades +EV Validadas</span>
          <span className="text-lg font-mono font-extrabold text-emerald-400">
            {scanResults.approvedOpportunities.length}
          </span>
        </div>
        <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/80">
          <span className="text-[10px] text-slate-500 uppercase font-semibold block">Partidos con Valor (+EV)</span>
          <span className="text-lg font-mono font-extrabold text-amber-400">
            {scanResults.fixturesWithApprovedOps}
          </span>
        </div>
      </div>

      {/* Filter Controls Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {/* Search Field */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Buscar equipo, liga o mercado (ej. BTTS, Real Madrid)..."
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
              <option value="ALL">Todas las Ligas Habilitadas</option>
              {ALL_COMPETITION_OPTIONS.map(league => (
                <option key={league} value={league}>{league}</option>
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
              <option value="ALL">Todos los Estados (Próximos / En Vivo)</option>
              <option value="UPCOMING">Próximos Partidos</option>
              <option value="LIVE">En Vivo (En Juego)</option>
            </select>
          </div>
        </div>

        {/* Quick League Filter Chips */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 pt-2 border-t border-slate-800/60">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">Ligas Rápidas:</span>
          <button
            onClick={() => setSelectedLeague('ALL')}
            className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              selectedLeague === 'ALL'
                ? 'bg-emerald-500 text-slate-950 shadow-sm shadow-emerald-500/20'
                : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            Todas
          </button>
          {ALL_COMPETITION_OPTIONS.map(league => (
            <button
              key={league}
              onClick={() => setSelectedLeague(league)}
              className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedLeague === league
                  ? 'bg-emerald-500 text-slate-950 shadow-sm shadow-emerald-500/20'
                  : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {league}
            </button>
          ))}
        </div>
      </div>

      {/* VIEW MODE 1: GLOBAL OPPORTUNITY SCANNER (Ranks all +EV opportunities across all matches and markets) */}
      {viewMode === 'GLOBAL_SCANNER' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
                Oportunidades de Valor Esperado Positivo (+EV) Detectadas ({filteredApprovedOps.length})
              </h2>
            </div>
            {scanResults.rejectedOpportunities.length > 0 && (
              <button
                onClick={() => setShowRejectedOps(!showRejectedOps)}
                className="text-xs text-slate-400 hover:text-slate-200 font-semibold flex items-center space-x-1 cursor-pointer"
              >
                <span>{showRejectedOps ? 'Ocultar' : 'Ver'} Oportunidades No Validadas ({scanResults.rejectedOpportunities.length})</span>
                {showRejectedOps ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            )}
          </div>

          {filteredApprovedOps.length === 0 ? (
            <div className="bg-slate-900 border-2 border-amber-500/30 rounded-2xl p-10 text-center space-y-4 shadow-xl">
              <ShieldAlert className="w-12 h-12 text-amber-400 mx-auto animate-pulse" />
              <div className="space-y-2 max-w-xl mx-auto">
                <h3 className="text-slate-100 font-extrabold text-lg leading-snug">
                  No mathematically validated betting opportunities were found today. Capital preservation takes priority.
                </h3>
                <p className="text-amber-300/90 text-xs font-semibold">
                  No se encontraron oportunidades de apuestas matemáticamente validadas hoy. La preservación del capital tiene prioridad.
                </p>
                <p className="text-slate-400 text-xs pt-2 leading-relaxed">
                  ModuBet IA protege tu capital rechazando el 95%+ de los mercados. Ninguna oportunidad de los partidos analizados superó simultáneamente los criterios estrictos de EV (+{scannerSettings.minEV}%), Confianza ({scannerSettings.minConfidence}%), DQI ({scannerSettings.minDQI}) y Criterio de Kelly.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredApprovedOps.map(scanned => {
                const op = scanned.opportunity;
                const match = scanned.match;

                return (
                  <div
                    key={scanned.id}
                    className="bg-slate-900/95 border border-slate-800 hover:border-emerald-500/50 rounded-2xl p-4 sm:p-5 space-y-4 transition-all shadow-xl flex flex-col justify-between relative overflow-hidden group"
                  >
                    {/* Rank Badge & Composite Score Badge */}
                    <div className="flex items-center justify-end space-x-1 mb-1">
                      {scanned.isElite && (
                        <div className="bg-gradient-to-r from-amber-500 to-emerald-500 text-slate-950 font-black text-[10px] px-2 py-0.5 rounded font-mono flex items-center gap-1 shadow-md">
                          <Sparkles className="w-3 h-3 fill-slate-950" />
                          <span>ÉLITE</span>
                        </div>
                      )}
                      <div className="bg-emerald-500 text-slate-950 font-black text-xs px-2.5 py-0.5 rounded shadow-lg font-mono">
                        #{scanned.globalRank} RANK
                      </div>
                    </div>

                    <div className="space-y-3">
                      {/* Top Match Header */}
                      <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
                        <div className="flex items-center space-x-2 min-w-0">
                          <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span className="text-xs font-bold text-slate-300 truncate">{match.league}</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400 shrink-0">
                          {match.kickoffTime} • {match.matchDate}
                        </span>
                      </div>

                      {/* Teams Matchup */}
                      <div className="flex items-center justify-between py-1">
                        <div className="flex items-center space-x-2">
                          <img src={match.homeTeam.logo} alt={match.homeTeam.name} className="w-6 h-6 rounded-full bg-slate-800 object-cover" />
                          <span className="font-extrabold text-slate-100 text-xs">{match.homeTeam.name}</span>
                        </div>
                        <span className="text-[11px] font-bold text-slate-500 px-2">VS</span>
                        <div className="flex items-center space-x-2">
                          <span className="font-extrabold text-slate-100 text-xs">{match.awayTeam.name}</span>
                          <img src={match.awayTeam.logo} alt={match.awayTeam.name} className="w-6 h-6 rounded-full bg-slate-800 object-cover" />
                        </div>
                      </div>

                      {/* Opportunity Market Box */}
                      <div className="bg-slate-950 border border-emerald-500/30 rounded-xl p-3.5 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-1.5">
                            <span className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-wider bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                              {op.category}
                            </span>
                            {/* Composite Opportunity Score (0-100) Badge */}
                            <span className="text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/30">
                              Score: {scanned.score}/100
                            </span>
                          </div>
                          <span className="text-[10px] font-mono font-bold text-slate-400">
                            Kelly: <span className="text-emerald-400">{op.kellyStake}</span>
                          </span>
                        </div>

                        <div className="text-base font-extrabold text-slate-100 flex items-center justify-between">
                          <span>{op.marketName}</span>
                          <span className="font-mono text-emerald-400 text-lg font-black">@{op.odds}</span>
                        </div>

                        {/* EV & Model Probability Badges */}
                        <div className="grid grid-cols-3 gap-2 pt-1 text-center font-mono">
                          <div className="bg-emerald-500/10 border border-emerald-500/30 p-1.5 rounded-lg">
                            <span className="block text-[9px] text-slate-400">Valor Esperado (+EV)</span>
                            <span className="text-xs font-black text-emerald-400">+{op.expectedValue}% EV</span>
                          </div>
                          <div className="bg-slate-900 border border-slate-800 p-1.5 rounded-lg">
                            <span className="block text-[9px] text-slate-400">Prob. Modelo</span>
                            <span className="text-xs font-bold text-cyan-400">{op.predictionProbability}%</span>
                          </div>
                          <div className="bg-slate-900 border border-slate-800 p-1.5 rounded-lg">
                            <span className="block text-[9px] text-slate-400">Cuota Justa</span>
                            <span className="text-xs font-bold text-slate-300">@{op.fairOdds}</span>
                          </div>
                        </div>

                        {/* Rationale text */}
                        <p className="text-[11px] text-slate-300 pt-1 leading-relaxed">
                          {op.aiRationale}
                        </p>

                        {/* Selection Explanation Box */}
                        {scanned.selectionReason && (
                          <div className="bg-emerald-950/40 border border-emerald-500/20 rounded-lg p-2 text-[10.5px] text-emerald-300/90 font-medium leading-snug space-y-1 mt-2">
                            <div className="flex items-center space-x-1.5 font-bold text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Por qué ganó este mercado:</span>
                            </div>
                            <p className="italic">{scanned.selectionReason}</p>
                            {scanned.competingMarketsCount ? (
                              <p className="text-[9.5px] text-slate-400 pt-0.5 font-mono">
                                • {scanned.competingMarketsCount} mercado(s) alternativos de este partido fueron colapsados por menor Elite Score.
                              </p>
                            ) : null}
                          </div>
                        )}
                      </div>

                      {/* Scores Telemetry */}
                      <div className="flex items-center justify-between text-[11px] bg-slate-950/60 p-2 rounded-xl border border-slate-800/80">
                        <div className="flex items-center space-x-1.5">
                          <span className="text-slate-500">Confianza Modelo:</span>
                          <span className="font-mono font-bold text-cyan-400">{op.confidenceScore}%</span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <span className="text-slate-500">DQI:</span>
                          <span className="font-mono font-bold text-amber-400">{scanned.dqi.score}/100</span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <span className="text-slate-500">Riesgo:</span>
                          <span className={`font-extrabold px-1.5 py-0.2 rounded text-[9.5px] ${
                            op.riskTier === 'RIESGO_CONTROLADO' ? 'bg-emerald-500/20 text-emerald-400' :
                            op.riskTier === 'RIESGO_BAJO' ? 'bg-cyan-500/20 text-cyan-400' :
                            'bg-amber-500/20 text-amber-400'
                          }`}>
                            {op.riskTier.replace('_', ' ')}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Process Match Action Buttons */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
                      {scanned.explainableReport && (
                        <button
                          onClick={() => setSelectedReportForModal(scanned.explainableReport || null)}
                          className="flex items-center justify-center space-x-1.5 bg-slate-950 hover:bg-slate-800 text-emerald-400 border border-emerald-500/30 font-bold py-2 px-3 rounded-xl text-xs transition-all cursor-pointer"
                        >
                          <Brain className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Justificación Explicable (Fase 7)</span>
                        </button>
                      )}

                      <button
                        onClick={() => onSelectMatchForAnalysis(match)}
                        className={`flex items-center justify-center space-x-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2 px-3 rounded-xl text-xs transition-all shadow-md shadow-emerald-500/20 cursor-pointer ${
                          !scanned.explainableReport ? 'col-span-2' : ''
                        }`}
                      >
                        <Zap className="w-3.5 h-3.5 fill-slate-950" />
                        <span>Ver Análisis del Partido</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Explainable Report Modal */}
          {selectedReportForModal && (
            <ExplainableReportView 
              report={selectedReportForModal} 
              onClose={() => setSelectedReportForModal(null)} 
            />
          )}

          {/* Rejected Opportunities Drawer */}
          {showRejectedOps && filteredRejectedOps.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-slate-800">
              <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                <span>Oportunidades Rechazadas por umbrales o EV Negativo ({filteredRejectedOps.length})</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 opacity-75">
                {filteredRejectedOps.slice(0, 6).map(scanned => (
                  <div key={scanned.id} className="bg-slate-950 border border-slate-800/80 rounded-xl p-3.5 space-y-2 text-xs">
                    <div className="flex justify-between text-slate-400">
                      <span className="font-bold text-slate-300">{scanned.match.homeTeam.name} vs {scanned.match.awayTeam.name}</span>
                      <span className="text-[10px] bg-red-500/10 text-red-400 border border-red-500/20 px-1.5 py-0.2 rounded font-bold">
                        NO BET
                      </span>
                    </div>
                    <div className="text-slate-300 font-semibold flex justify-between">
                      <span>{scanned.opportunity.marketName}</span>
                      <span className="font-mono">@{scanned.opportunity.odds}</span>
                    </div>
                    <p className="text-[11px] text-amber-400/90 font-medium italic">
                      Motivo de Rechazo: {scanned.rejectionReason || scanned.whyNotBet.primaryReason}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* VIEW MODE 2: TRADITIONAL FIXTURE LIST */}
      {viewMode === 'FIXTURE_LIST' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Mostrando {filteredMatches.length} partidos filtrados de {matches.length} totales</span>
          </div>

          {filteredMatches.length === 0 ? (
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
                            <span>{match.homeTeam.positionLabel || (match.homeTeam.position ? `Posición #${match.homeTeam.position}` : 'Posición n/a')}</span>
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
                            <span>{match.awayTeam.positionLabel || (match.awayTeam.position ? `Posición #${match.awayTeam.position}` : 'Posición n/a')}</span>
                          </div>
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
      )}
    </div>
  );
};
