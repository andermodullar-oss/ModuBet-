import React, { useState, useEffect } from 'react';
import { Navigation, ModuleType } from './components/Navigation.js';
import { DashboardModule } from './components/DashboardModule.js';
import { ScannerModule } from './components/ScannerModule.js';
import { AnalysisEngineModule } from './components/AnalysisEngineModule.js';
import { StatisticsEngineModule } from './components/StatisticsEngineModule.js';
import { HistoryModule } from './components/HistoryModule.js';
import { AccuracyModule } from './components/AccuracyModule.js';
import { SettingsModule } from './components/SettingsModule.js';
import { DiagnosticsPanel } from './components/DiagnosticsPanel.js';
import { NoBetEngineView } from './components/NoBetEngineView.js';
import { MatchFixture, AccuracyStats, SystemSettings, HistoryItem, AIAnalysisReport } from './types/index.js';
import { NoBetIntelligenceEngine } from './services/NoBetIntelligenceEngine.js';
import { MarketEngineRegistry } from './services/markets/MarketEngineRegistry.js';
import { DataQualityEngine } from './services/AnalysisEngine.js';

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleType>('dashboard');
  const [matches, setMatches] = useState<MatchFixture[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<MatchFixture | null>(null);
  const [accuracyStats, setAccuracyStats] = useState<AccuracyStats | null>(null);
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);
  const [settings, setSettings] = useState<SystemSettings>({
    language: 'ES',
    oddsFormat: 'DECIMAL',
    riskTolerance: 'BALANCEADO',
    minConfidenceFilter: 6,
    autoScanInterval: 15,
    selectedLeagues: ['Premier League', 'La Liga', 'Serie A', 'Bundesliga', 'UEFA Champions League', 'Brasileirão'],
    dataProvider: 'FOOTBALL_DATA_API'
  });
  const [isAiConnected, setIsAiConnected] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Fetch initial data on mount
  useEffect(() => {
    async function fetchInitialData() {
      try {
        const [fixturesRes, accuracyRes, historyRes, settingsRes] = await Promise.all([
          fetch('/api/fixtures').then(res => res.json()),
          fetch('/api/accuracy').then(res => res.json()),
          fetch('/api/history').then(res => res.json()),
          fetch('/api/settings').then(res => res.json())
        ]);

        if (fixturesRes.matches) {
          setMatches(fixturesRes.matches);
          if (fixturesRes.matches.length > 0) {
            setSelectedMatch(fixturesRes.matches[0]);
          }
        }
        if (accuracyRes) setAccuracyStats(accuracyRes);
        if (Array.isArray(historyRes)) setHistoryItems(historyRes);
        if (settingsRes) setSettings(settingsRes);
      } catch (err) {
        console.error('Failed to load initial data from ModuBet IA server:', err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchInitialData();
  }, []);

  const handleSelectMatchForAnalysis = (match: MatchFixture) => {
    setSelectedMatch(match);
    setActiveModule('analysis');
  };

  const handleToggleProviderMode = async (newMode: 'FOOTBALL_DATA_API' | 'SIMULATED_PRO') => {
    try {
      setIsLoading(true);
      await fetch('/api/provider-mode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: newMode })
      });
      setSettings(prev => ({ ...prev, dataProvider: newMode }));
      const fixturesRes = await fetch('/api/fixtures').then(res => res.json());
      if (fixturesRes.matches) {
        setMatches(fixturesRes.matches);
        setSelectedMatch(fixturesRes.matches.length > 0 ? fixturesRes.matches[0] : null);
      }
    } catch (err) {
      console.error('Failed to toggle provider mode:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveToHistory = async (
    matchId: string,
    pick: string,
    odds: number,
    confidence: number,
    report: AIAnalysisReport
  ) => {
    try {
      const response = await fetch('/api/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ matchId, pick, odds, confidence, report })
      });

      if (response.ok) {
        const newItem: HistoryItem = await response.json();
        setHistoryItems(prev => [newItem, ...prev]);
        // Refresh accuracy stats
        const accRes = await fetch('/api/accuracy').then(res => res.json());
        if (accRes) setAccuracyStats(accRes);
      }
    } catch (err) {
      console.error('Error saving history item:', err);
    }
  };

  const handleRefreshFixtures = async () => {
    try {
      const fixturesRes = await fetch('/api/fixtures').then(res => res.json());
      if (fixturesRes.matches) {
        setMatches(fixturesRes.matches);
        setSelectedMatch(fixturesRes.matches.length > 0 ? fixturesRes.matches[0] : null);
      }
    } catch (err) {
      console.error('Error refreshing fixtures:', err);
    }
  };

  const handleUpdateSettings = async (newSettings: SystemSettings) => {
    const dataProviderChanged = newSettings.dataProvider !== settings.dataProvider;
    setSettings(newSettings);
    try {
      await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings)
      });
      if (dataProviderChanged) {
        await handleRefreshFixtures();
      }
    } catch (err) {
      console.error('Error updating settings:', err);
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 font-sans text-slate-200 overflow-hidden">
      {/* Sidebar & Mobile Navigation */}
      <Navigation
        activeModule={activeModule}
        setActiveModule={setActiveModule}
        isAiConnected={isAiConnected}
        hitRate={accuracyStats?.hitRate || 77.5}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        {/* Desktop Top Header */}
        <header className="hidden md:flex h-16 border-b border-slate-800 items-center justify-between px-8 bg-slate-900/50 shrink-0">
          <div className="flex items-center gap-4 text-sm">
            <span className="flex items-center gap-2 text-slate-400 font-medium">
              <span className={`w-2.5 h-2.5 rounded-full ${matches.length > 0 ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              Live Scanner: <span className="text-white font-mono uppercase font-bold">{matches.length} Matches Activos</span>
            </span>

            {/* Provider Mode Badge & Quick API Configuration Link */}
            <button
              onClick={() => setActiveModule('settings')}
              title="Haz clic para abrir Configuración de API Football-Data.org"
              className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border uppercase tracking-wider flex items-center space-x-1 cursor-pointer hover:scale-105 transition-all ${
                settings.dataProvider === 'SIMULATED_PRO'
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/30 hover:bg-amber-500/20'
                  : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
              }`}
            >
              <span>{settings.dataProvider === 'SIMULATED_PRO' ? '⚡ MODO DEMO ACTIVO' : '🌐 PROVEEDOR REAL API'}</span>
            </button>

            <button
              onClick={() => setActiveModule('settings')}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[10px] font-bold rounded-full uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer"
              title="Configurar clave API de Football-Data.org"
            >
              <span>⚙️ Configurar API</span>
            </button>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-xs text-slate-400">
              Confidence Interval: <span className="text-emerald-400 font-mono font-bold">91%</span>
            </div>
            <button
              onClick={() => setActiveModule('scanner')}
              className="px-4 py-1.5 bg-emerald-500 text-slate-950 text-xs font-bold rounded-full uppercase tracking-tighter hover:bg-emerald-400 transition-all shadow-md shadow-emerald-500/20 cursor-pointer"
            >
              Escanear Partidos
            </button>
          </div>
        </header>

        {/* Content Container */}
        <div className="flex-1 p-3 sm:p-6 lg:p-8 pb-24 md:pb-8 space-y-6 max-w-7xl w-full mx-auto min-w-0 overflow-x-hidden">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-24 space-y-4">
              <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-xs font-semibold text-slate-400">Cargando ModuBet IA Engine...</p>
            </div>
          ) : (
            <>
              {activeModule === 'dashboard' && (
                <DashboardModule
                  matches={matches}
                  accuracyStats={accuracyStats}
                  providerMode={settings.dataProvider}
                  onSelectMatchForAnalysis={handleSelectMatchForAnalysis}
                  onNavigateToModule={(mod) => setActiveModule(mod)}
                  onToggleProviderMode={handleToggleProviderMode}
                />
              )}

              {activeModule === 'scanner' && (
                <ScannerModule
                  matches={matches}
                  providerMode={settings.dataProvider}
                  onSelectMatchForAnalysis={handleSelectMatchForAnalysis}
                  onToggleProviderMode={handleToggleProviderMode}
                />
              )}

              {activeModule === 'nobet' && (() => {
                const evaluations = matches.map(m => {
                  const dqi = DataQualityEngine.calculateDQI(m);
                  const marketResults = MarketEngineRegistry.evaluateMatch(m);
                  return NoBetIntelligenceEngine.evaluateMatch(m, marketResults, dqi);
                });
                const dailyReport = NoBetIntelligenceEngine.evaluateDailySlate(evaluations);
                return <NoBetEngineView evaluations={evaluations} dailyReport={dailyReport} />;
              })()}

              {activeModule === 'analysis' && (
                <AnalysisEngineModule
                  matches={matches}
                  selectedMatch={selectedMatch}
                  onSelectMatch={setSelectedMatch}
                  onSaveToHistory={handleSaveToHistory}
                />
              )}

              {activeModule === 'stats' && (
                <StatisticsEngineModule
                  matches={matches}
                />
              )}

              {activeModule === 'history' && (
                <HistoryModule
                  historyItems={historyItems}
                />
              )}

              {activeModule === 'accuracy' && (
                <AccuracyModule
                  accuracyStats={accuracyStats}
                />
              )}

              {activeModule === 'settings' && (
                <SettingsModule
                  settings={settings}
                  onUpdateSettings={handleUpdateSettings}
                  onRefreshFixtures={handleRefreshFixtures}
                />
              )}
            </>
          )}
        </div>
      </main>

      {/* Floating API Diagnostics Panel */}
      <DiagnosticsPanel selectedMatch={selectedMatch} />
    </div>
  );
}
