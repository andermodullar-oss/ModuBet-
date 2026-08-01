import React, { useState } from 'react';
import { SystemSettings, League } from '../types/index.js';
import { Settings, Save, Check, Globe, DollarSign, Sliders, ShieldCheck, Database } from 'lucide-react';

interface SettingsModuleProps {
  settings: SystemSettings;
  onUpdateSettings: (newSettings: SystemSettings) => void;
}

export const SettingsModule: React.FC<SettingsModuleProps> = ({ settings, onUpdateSettings }) => {
  const [formData, setFormData] = useState<SystemSettings>(settings);
  const [isSaved, setIsSaved] = useState<boolean>(false);

  const availableLeagues: League[] = [
    'Premier League',
    'La Liga',
    'Serie A',
    'Bundesliga',
    'Ligue 1',
    'UEFA Champions League',
    'Brasileirão',
    'Copa Libertadores'
  ];

  const handleToggleLeague = (league: League) => {
    const current = formData.selectedLeagues || [];
    const exists = current.includes(league);
    const updated = exists
      ? current.filter(l => l !== league)
      : [...current, league];

    setFormData({ ...formData, selectedLeagues: updated });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight flex items-center space-x-2">
            <Settings className="w-6 h-6 text-emerald-400" />
            <span>Configuración del Sistema ModuBet IA</span>
          </h1>
          <p className="text-slate-400 text-xs">
            Personaliza el comportamiento del motor predictivo, tolerancias de riesgo, cuotas y proveedores de datos.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Preference Settings Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* General Preferences */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider flex items-center space-x-2">
              <Globe className="w-4 h-4 text-emerald-400" />
              <span>Formatos & Idioma</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 font-medium mb-1">Idioma de la Interfaz:</label>
                <select
                  value={formData.language}
                  onChange={(e) => setFormData({ ...formData, language: e.target.value as 'ES' | 'EN' })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 font-bold focus:outline-none focus:border-emerald-500/50"
                >
                  <option value="ES">Español (América Latina / España)</option>
                  <option value="EN">English (International)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Formato de Cuotas:</label>
                <select
                  value={formData.oddsFormat}
                  onChange={(e) => setFormData({ ...formData, oddsFormat: e.target.value as any })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 font-bold focus:outline-none focus:border-emerald-500/50"
                >
                  <option value="DECIMAL">Decimal (@1.85)</option>
                  <option value="AMERICAN">Americano (+120 / -110)</option>
                  <option value="FRACTIONAL">Fraccionario (17/20)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Risk Profile & Filters */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-emerald-400" />
              <span>Perfil de Riesgo & Umbral Mínimo</span>
            </h3>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-medium mb-1">Tolerancia de Riesgo del Algoritmo:</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['CONSERVADOR', 'BALANCEADO', 'AGRESIVO'] as const).map(risk => (
                    <button
                      type="button"
                      key={risk}
                      onClick={() => setFormData({ ...formData, riskTolerance: risk })}
                      className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        formData.riskTolerance === risk
                          ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                          : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {risk}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-400 font-medium mb-1">
                  <span>Filtro Mínimo de Confianza en Modo Conservador:</span>
                  <span className="font-mono font-bold text-emerald-400">{formData.conservativeThreshold || 80}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="95"
                  step="5"
                  value={formData.conservativeThreshold || 80}
                  onChange={(e) => setFormData({ ...formData, conservativeThreshold: parseInt(e.target.value), minConfidenceFilter: parseInt(e.target.value) })}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Selected Leagues Selector */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>Ligas Activas en el Escáner</span>
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            {availableLeagues.map(league => {
              const isSelected = formData.selectedLeagues?.includes(league);
              return (
                <button
                  type="button"
                  key={league}
                  onClick={() => handleToggleLeague(league)}
                  className={`p-3 rounded-xl border text-left font-bold transition-all flex items-center justify-between cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className="truncate">{league}</span>
                  {isSelected && <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Data Architecture & Provider Selection */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider flex items-center space-x-2">
              <Database className="w-4 h-4 text-cyan-400" />
              <span>Arquitectura de Datos (FootballDataService Layer)</span>
            </h3>
            <span className="text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded font-mono font-bold">
              DATOS EN VIVO / SIMULADOS
            </span>
          </div>

          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800/80 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <strong className="text-slate-200 text-xs block">Proveedor Activo:</strong>
                <p className="text-slate-400 text-xs">
                  {formData.dataProvider === 'FOOTBALL_DATA_API' 
                    ? 'Conectado a Football-Data.org API (Datos Reales)' 
                    : 'ModuBet Simulated Pro Data Engine (Datos Estructurados de Alta Fidelidad)'}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, dataProvider: 'SIMULATED_PRO' })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    formData.dataProvider !== 'FOOTBALL_DATA_API'
                      ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  ⚡ Datos Simulados
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, dataProvider: 'FOOTBALL_DATA_API' })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    formData.dataProvider === 'FOOTBALL_DATA_API'
                      ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  🌐 Football-Data API
                </button>
              </div>
            </div>

            <div className="text-[11px] text-slate-400 bg-slate-900/60 p-3 rounded-lg border border-slate-800 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-slate-300 font-medium">Estado de API Externa:</span>
                <span className="text-emerald-400 font-mono font-bold">FOOTBALL_DATA_API_KEY en .env.example</span>
              </div>
              <p>
                La capa <code className="text-cyan-400">FootballDataService</code> separa limpiamente la lógica predictiva de las fuentes de información. Soporta métricas de xG, alineaciones, bajas/lesiones y cuotas tanto en modo simulado como a través de endpoints REST reales.
              </p>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="flex items-center space-x-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-6 py-3 rounded-xl transition-all shadow-lg shadow-emerald-500/20 cursor-pointer"
          >
            {isSaved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>{isSaved ? 'Guardado Exitosamente' : 'Guardar Preferencias'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
