import React from 'react';
import { LayoutDashboard, Radar, ShieldAlert, BrainCircuit, BarChart3, History, Target, Settings, Sparkles, RefreshCw } from 'lucide-react';

export type ModuleType = 'dashboard' | 'scanner' | 'nobet' | 'analysis' | 'stats' | 'history' | 'accuracy' | 'settings';

interface NavigationProps {
  activeModule: ModuleType;
  setActiveModule: (module: ModuleType) => void;
  isAiConnected: boolean;
  hitRate?: number;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeModule,
  setActiveModule,
  isAiConnected,
  hitRate = 84.2
}) => {
  const navItems: { id: ModuleType; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'scanner', label: 'Match Scanner', icon: <Radar className="w-4 h-4" />, badge: 'EN VIVO' },
    { id: 'nobet', label: 'No Bet Engine', icon: <ShieldAlert className="w-4 h-4" />, badge: 'FASE 9' },
    { id: 'analysis', label: 'Analysis Engine', icon: <BrainCircuit className="w-4 h-4" /> },
    { id: 'stats', label: 'Stats Engine', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'history', label: 'Historial', icon: <History className="w-4 h-4" /> },
    { id: 'accuracy', label: 'Precisión Yield', icon: <Target className="w-4 h-4" /> },
    { id: 'settings', label: 'Configuración', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <>
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex w-64 border-r border-slate-800 bg-slate-900 flex-col h-screen sticky top-0 flex-shrink-0 select-none">
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveModule('dashboard')}>
            <div className="w-8 h-8 bg-emerald-500 rounded flex items-center justify-center text-slate-950 font-black italic text-lg shadow-md shadow-emerald-500/20">
              M
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              ModuBet <span className="text-emerald-400">IA</span>
            </h1>
          </div>
          <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
            PRO
          </span>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveModule(item.id)}
                className={`w-full px-3 py-2.5 rounded-lg flex items-center justify-between text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm font-semibold'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  {item.icon}
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-[9px] bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded border border-red-500/20 font-bold uppercase">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer Widgets */}
        <div className="p-4 border-t border-slate-800 space-y-3">
          {/* Monthly Accuracy Widget */}
          <div
            onClick={() => setActiveModule('accuracy')}
            className="bg-slate-800/50 hover:bg-slate-800 p-3.5 rounded-xl border border-slate-700/50 transition-all cursor-pointer group"
          >
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                Precisión del Mes
              </span>
              <Sparkles className="w-3.5 h-3.5 text-emerald-400 group-hover:rotate-12 transition-transform" />
            </div>
            <div className="text-2xl font-mono font-bold text-emerald-400">{hitRate}%</div>
            <div className="w-full bg-slate-700 h-1.5 rounded-full mt-2 overflow-hidden">
              <div className="bg-emerald-500 h-full transition-all duration-500" style={{ width: `${Math.min(100, hitRate)}%` }} />
            </div>
          </div>

          {/* Quick AI Status & Data Provider Indicator */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-400 px-2 py-1 bg-slate-950/40 rounded-lg border border-slate-800/60">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${isAiConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`} />
                <span className="text-[11px] font-medium text-slate-300">
                  {isAiConnected ? 'Gemini 3.6 Flash' : 'Analítico Local'}
                </span>
              </div>
              <span className="text-[9px] text-emerald-400 font-mono font-bold">ACTIVO</span>
            </div>

            {/* Data Provider Source Badge */}
            <div 
              onClick={() => setActiveModule('settings')}
              title="Haz clic para configurar el proveedor de datos de fútbol"
              className="flex items-center justify-between text-xs px-2 py-1 bg-slate-800/60 hover:bg-slate-800 rounded-lg border border-slate-700/50 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-1.5 overflow-hidden">
                <RefreshCw className="w-3 h-3 text-cyan-400 shrink-0" />
                <span className="text-[10px] text-slate-300 font-medium truncate">
                  Datos: <span className="text-cyan-400 font-semibold">Simulado Pro</span>
                </span>
              </div>
              <span className="text-[8px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-1 py-0.2 rounded uppercase font-bold shrink-0">
                SIM
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 px-4 h-14 flex items-center justify-between text-slate-100">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveModule('dashboard')}>
          <div className="w-7 h-7 bg-emerald-500 rounded flex items-center justify-center text-slate-950 font-black italic text-sm">
            M
          </div>
          <span className="text-base font-bold text-white">
            ModuBet <span className="text-emerald-400">IA</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveModule('scanner')}
            className="px-3 py-1 bg-emerald-500 text-slate-950 text-[11px] font-bold rounded-full uppercase tracking-tighter hover:bg-emerald-400 cursor-pointer"
          >
            Escáner Live
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-slate-900/95 backdrop-blur-lg border-t border-slate-800 text-slate-400 px-2 py-1 shadow-2xl safe-area-pb">
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none py-0.5 max-w-full">
          {navItems.map((item) => {
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveModule(item.id)}
                className={`flex flex-col items-center justify-center min-w-[62px] min-h-[44px] px-1 py-1 rounded-xl transition-all cursor-pointer shrink-0 ${
                  isActive
                    ? 'text-emerald-400 bg-emerald-500/10 font-bold border border-emerald-500/20'
                    : 'hover:text-slate-200'
                }`}
              >
                <div className="relative">
                  {item.icon}
                  {item.badge && (
                    <span className="absolute -top-1 -right-2 w-2 h-2 rounded-full bg-red-500 animate-ping" />
                  )}
                </div>
                <span className="text-[9px] mt-0.5 truncate max-w-full font-medium leading-none">
                  {item.label.split(' ')[0]}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};

