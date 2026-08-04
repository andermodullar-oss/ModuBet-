import React, { useState, useEffect } from 'react';
import { SystemSettings, League } from '../types/index.js';
import { Settings, Save, Check, Globe, Sliders, ShieldCheck, Database, Key, RefreshCw, AlertCircle, CheckCircle2, Eye, EyeOff, Lock, Server } from 'lucide-react';

interface SettingsModuleProps {
  settings: SystemSettings;
  onUpdateSettings: (newSettings: SystemSettings) => void;
  onRefreshFixtures?: () => void;
}

interface ApiTestResult {
  status: 'CONNECTED' | 'MISSING_KEY' | 'INVALID_KEY' | 'API_ERROR' | 'IDLE';
  httpStatus: number | null;
  message: string;
  fixturesCount: number;
  dataOrigin: string;
  maskedKey: string | null;
}

export const SettingsModule: React.FC<SettingsModuleProps> = ({ settings, onUpdateSettings, onRefreshFixtures }) => {
  const [formData, setFormData] = useState<SystemSettings>(settings);
  const [isSaved, setIsSaved] = useState<boolean>(false);

  // API Key Configuration State
  const [apiKeyInput, setApiKeyInput] = useState<string>('');
  const [showApiKey, setShowApiKey] = useState<boolean>(false);
  const [isSavingKey, setIsSavingKey] = useState<boolean>(false);
  const [isTestingKey, setIsTestingKey] = useState<boolean>(false);
  const [maskedKey, setMaskedKey] = useState<string | null>(null);
  const [apiConfigured, setApiConfigured] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<ApiTestResult | null>(null);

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

  // Fetch initial key status
  const fetchKeyStatus = async () => {
    try {
      const res = await fetch('/api/config/key-status');
      if (res.ok) {
        const data = await res.json();
        setMaskedKey(data.maskedKey || null);
        setApiConfigured(Boolean(data.apiConfigured));
      }
    } catch (err) {
      console.error('Error fetching API key status:', err);
    }
  };

  useEffect(() => {
    fetchKeyStatus();
  }, []);

  const handleSaveApiKey = async () => {
    if (!apiKeyInput.trim() && !maskedKey) return;
    setIsSavingKey(true);
    try {
      const res = await fetch('/api/config/key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: apiKeyInput })
      });
      const data = await res.json();
      setTestResult({
        status: data.status || (data.success ? 'CONNECTED' : 'INVALID_KEY'),
        httpStatus: data.httpStatus,
        message: data.message,
        fixturesCount: data.fixturesCount ?? 0,
        dataOrigin: data.dataOrigin || 'NONE',
        maskedKey: data.maskedKey
      });
      setMaskedKey(data.maskedKey);
      setApiConfigured(Boolean(data.maskedKey));
      setApiKeyInput('');

      // Refresh fixtures across app if key connects
      if (data.status === 'CONNECTED' && onRefreshFixtures) {
        onRefreshFixtures();
      }
    } catch (err: any) {
      setTestResult({
        status: 'API_ERROR',
        httpStatus: 500,
        message: err.message || 'Error guardando clave API',
        fixturesCount: 0,
        dataOrigin: 'NONE',
        maskedKey
      });
    } finally {
      setIsSavingKey(false);
    }
  };

  const handleTestConnection = async () => {
    setIsTestingKey(true);
    try {
      const res = await fetch('/api/config/test-key', { method: 'POST' });
      const data = await res.json();
      setTestResult({
        status: data.status || (data.success ? 'CONNECTED' : 'INVALID_KEY'),
        httpStatus: data.httpStatus,
        message: data.message,
        fixturesCount: data.fixturesCount ?? 0,
        dataOrigin: data.dataOrigin || 'NONE',
        maskedKey: data.maskedKey
      });
      setMaskedKey(data.maskedKey);
      setApiConfigured(Boolean(data.maskedKey));

      if (data.status === 'CONNECTED' && onRefreshFixtures) {
        onRefreshFixtures();
      }
    } catch (err: any) {
      setTestResult({
        status: 'API_ERROR',
        httpStatus: 500,
        message: err.message || 'Error probando conexión API',
        fixturesCount: 0,
        dataOrigin: 'NONE',
        maskedKey
      });
    } finally {
      setIsTestingKey(false);
    }
  };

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

      {/* API CONFIGURATION SECTION (CRITICAL PROVIDER INTEGRATION) */}
      <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-6 space-y-6 shadow-xl shadow-emerald-950/20">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
              <Key className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-100 tracking-tight">
                Configuración de API Externa (Football-Data.org)
              </h2>
              <p className="text-slate-400 text-xs">
                Ingresa tu clave de API privada para alimentar el sistema con partidos y eventos en tiempo real.
              </p>
            </div>
          </div>

          {/* Connection Badge */}
          <div>
            {testResult?.status === 'CONNECTED' ? (
              <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5 uppercase tracking-wider">
                <CheckCircle2 className="w-3.5 h-3.5" /> CONNECTED
              </span>
            ) : testResult?.status === 'INVALID_KEY' ? (
              <span className="px-3 py-1 rounded-full text-xs font-black bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center gap-1.5 uppercase tracking-wider">
                <AlertCircle className="w-3.5 h-3.5" /> INVALID KEY
              </span>
            ) : testResult?.status === 'API_ERROR' ? (
              <span className="px-3 py-1 rounded-full text-xs font-black bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center gap-1.5 uppercase tracking-wider">
                <AlertCircle className="w-3.5 h-3.5" /> API ERROR
              </span>
            ) : apiConfigured ? (
              <span className="px-3 py-1 rounded-full text-xs font-black bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 flex items-center gap-1.5 uppercase tracking-wider">
                <Lock className="w-3.5 h-3.5" /> KEY CONFIGURED
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full text-xs font-black bg-slate-800 text-slate-400 border border-slate-700 flex items-center gap-1.5 uppercase tracking-wider">
                <AlertCircle className="w-3.5 h-3.5" /> MISSING KEY
              </span>
            )}
          </div>
        </div>

        {/* Input & Action Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 space-y-1.5">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
              Football-Data.org API Key:
            </label>
            <div className="relative flex items-center">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder={maskedKey ? `Clave activa: ${maskedKey}` : 'Ingresa tu FOOTBALL_DATA_API_KEY...'}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-4 pr-11 py-2.5 text-xs text-slate-100 font-mono tracking-wider focus:outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute right-3 text-slate-400 hover:text-slate-200 cursor-pointer"
                title={showApiKey ? 'Ocultar clave' : 'Mostrar clave'}
              >
                {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-slate-500 flex items-center gap-1">
              <Lock className="w-3 h-3 text-emerald-400" />
              <span>Seguridad: La clave se almacena exclusivamente en memoria del servidor y nunca se expone en la interfaz.</span>
            </p>
          </div>

          <div className="flex items-end gap-2">
            <button
              type="button"
              onClick={handleSaveApiKey}
              disabled={isSavingKey || (!apiKeyInput.trim() && !maskedKey)}
              className="flex-1 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-extrabold py-2.5 px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 cursor-pointer"
            >
              {isSavingKey ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{isSavingKey ? 'Guardando...' : 'Guardar Clave'}</span>
            </button>

            <button
              type="button"
              onClick={handleTestConnection}
              disabled={isTestingKey || (!apiConfigured && !apiKeyInput.trim())}
              className="bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 font-bold py-2.5 px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer border border-slate-700"
            >
              {isTestingKey ? <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" /> : <Server className="w-4 h-4 text-emerald-400" />}
              <span>{isTestingKey ? 'Probando...' : 'Probar Conexión'}</span>
            </button>
          </div>
        </div>

        {/* Connection Diagnostics Card */}
        {testResult && (
          <div className={`p-4 rounded-xl border space-y-3 ${
            testResult.status === 'CONNECTED'
              ? 'bg-emerald-950/20 border-emerald-500/30'
              : testResult.status === 'INVALID_KEY' || testResult.status === 'API_ERROR'
              ? 'bg-rose-950/20 border-rose-500/30'
              : 'bg-slate-950 border-slate-800'
          }`}>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-slate-400 text-[10px] block uppercase font-bold">Estado Conexión</span>
                <span className={`font-extrabold ${
                  testResult.status === 'CONNECTED' ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  {testResult.status}
                </span>
              </div>

              <div>
                <span className="text-slate-400 text-[10px] block uppercase font-bold">Código HTTP</span>
                <span className="font-mono font-bold text-slate-200">
                  {testResult.httpStatus ? `HTTP ${testResult.httpStatus}` : 'N/A'}
                </span>
              </div>

              <div>
                <span className="text-slate-400 text-[10px] block uppercase font-bold">Partidos Reales</span>
                <span className="font-mono font-bold text-emerald-400">
                  {testResult.fixturesCount} partidos
                </span>
              </div>

              <div>
                <span className="text-slate-400 text-[10px] block uppercase font-bold">Data Origin</span>
                <span className="font-mono font-bold text-cyan-400 uppercase">
                  {testResult.dataOrigin}
                </span>
              </div>
            </div>

            <div className="text-xs text-slate-300 font-mono bg-slate-950/80 p-2.5 rounded-lg border border-slate-800/80">
              {testResult.message}
            </div>
          </div>
        )}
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
                <span className="text-slate-300 font-medium">Estado de Clave en Servidor:</span>
                <span className="text-emerald-400 font-mono font-bold">
                  {maskedKey ? `Clave Activa: ${maskedKey}` : 'Sin Configurar'}
                </span>
              </div>
              <p>
                La capa <code className="text-cyan-400">FootballDataService</code> procesa datos reales mediante <code className="text-emerald-400">Football-Data.org</code>. Las claves se guardan únicamente en el servidor y nunca se exponen al cliente.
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
