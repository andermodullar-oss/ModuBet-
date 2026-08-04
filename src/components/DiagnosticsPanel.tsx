import React, { useState, useEffect } from 'react';
import { Bug, RefreshCw, X, ChevronDown, ChevronUp, Database, Radio, CheckCircle2, AlertTriangle, Code, Layers } from 'lucide-react';
import { MatchFixture } from '../types/index.js';
import { PROJECT_VERSION, ARCHITECTURE_VERSION } from '../constants/version.js';

interface ProbeResult {
  name: string;
  url: string;
  httpStatus: number;
  statusText: string;
  fixturesCount: number;
  diagnosis: string;
  responseSnippet: string;
}

interface ProviderMeta {
  id: string;
  name: string;
  type: string;
  status: 'ACTIVE' | 'DEGRADED' | 'DISCONNECTED' | 'FALLBACK' | 'RATE_LIMITED' | 'ERROR';
  qualityScore: number;
  lastUpdated: string;
  description: string;
}

interface DiagnosticsData {
  providerStatus: {
    mode: string;
    providerName: string;
    isSimulated: boolean;
    apiConfigured: boolean;
    cacheHit: boolean;
    quotaRemaining: number;
  };
  lastApiRequestTime: string | null;
  lastFetchStatus: {
    success: boolean;
    message: string;
    timestamp: string;
    count?: number;
  };
  lastExactUrlCalled?: string | null;
  lastHttpStatusCode?: number | null;
  lastResponseBodyRaw?: any;
  lastRequestParams?: { dateFrom?: string; dateTo?: string; competitions?: string } | null;
  probeResults?: ProbeResult[];
  fixturesReceivedCount: number;
  totalCachedMatches: number;
  competitionCodes: string[];
  first5RealFixtures: Array<{
    id: string;
    league: string;
    homeTeam: string;
    awayTeam: string;
    matchDate: string;
    status: string;
    dataOrigin: 'REAL_API' | 'SIMULATED';
  }>;
  selectedMatchInfo: {
    id: string | null;
    existsInCache: boolean;
    origin: 'REAL_API' | 'SIMULATED' | null;
    homeTeam: string | null;
    awayTeam: string | null;
  };
  providerMetas?: ProviderMeta[];
  oddsDiagnostics?: {
    status?: 'CONNECTED' | 'WAITING_API_KEY' | 'RATE_LIMITED' | 'ERROR';
    apiKeysConfigured: {
      theOddsApi: boolean;
      apiFootball: boolean;
    };
    quotaStats: {
      remainingRequests: number | null;
      requestsUsed: number | null;
      lastChecked: string | null;
    };
    cacheStats: {
      oddsApiEventsCached: number;
      matchOddsCached: number;
      cacheTtlMinutes: number;
    };
    lastCallStatus: {
      success: boolean;
      message: string;
      timestamp: string | null;
    };
    safetyEnforcement: {
      rule: string;
      active: boolean;
      description: string;
    };
  };
}

interface DiagnosticsPanelProps {
  selectedMatch: MatchFixture | null;
}

export function DiagnosticsPanel({ selectedMatch }: DiagnosticsPanelProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [data, setData] = useState<DiagnosticsData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [runningProbe, setRunningProbe] = useState<boolean>(false);
  const [showRawBody, setShowRawBody] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDiagnostics = async () => {
    setLoading(true);
    setError(null);
    try {
      const matchIdQuery = selectedMatch ? `?matchId=${encodeURIComponent(selectedMatch.id)}` : '';
      const res = await fetch(`/api/diagnostics${matchIdQuery}`);
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      const json: DiagnosticsData = await res.json();
      setData(json);
    } catch (err: any) {
      console.error('Error fetching diagnostics:', err);
      setError(err?.message || 'Error fetching diagnostics');
    } finally {
      setLoading(false);
    }
  };

  const handleRunProbe = async () => {
    setRunningProbe(true);
    try {
      await fetch('/api/diagnostics/probe', { method: 'POST' });
      await fetchDiagnostics();
    } catch (err: any) {
      console.error('Error running diagnostic probe:', err);
    } finally {
      setRunningProbe(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchDiagnostics();
    }
  }, [isOpen, selectedMatch?.id]);

  return (
    <div className="fixed bottom-4 right-4 z-50 font-sans">
      {/* Floating Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 px-3.5 py-2 bg-slate-900/90 hover:bg-slate-800 text-amber-400 border border-amber-500/30 rounded-full shadow-lg backdrop-blur-md text-xs font-mono font-semibold hover:border-amber-400 transition-all cursor-pointer group"
          title="Abrir Panel de Diagnóstico API"
        >
          <Bug className="w-3.5 h-3.5 text-amber-400 group-hover:rotate-12 transition-transform" />
          <span>API Diagnostics</span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
        </button>
      )}

      {/* Expanded Diagnostics Panel */}
      {isOpen && (
        <div className="w-[92vw] max-w-xl max-h-[85vh] bg-slate-900/95 border border-amber-500/30 rounded-2xl shadow-2xl backdrop-blur-xl flex flex-col overflow-hidden text-slate-200 animate-in fade-in slide-in-from-bottom-4 duration-200">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-slate-950/60">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400">
                <Bug className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                  Diagnóstico de API ModuBet IA
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono">v{PROJECT_VERSION} ({ARCHITECTURE_VERSION})</span>
                </h3>
                <p className="text-[11px] text-slate-400">Inspección de integración en tiempo real</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={fetchDiagnostics}
                disabled={loading}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors disabled:opacity-50 cursor-pointer"
                title="Actualizar datos"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
                title="Cerrar panel"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs font-mono">
            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-lg text-rose-300 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Error de diagnóstico: {error}</span>
              </div>
            )}

            {loading && !data && (
              <div className="py-8 text-center text-slate-400 flex flex-col items-center gap-2">
                <RefreshCw className="w-5 h-5 animate-spin text-amber-400" />
                <span>Consultando estado del servicio...</span>
              </div>
            )}

            {data && (
              <>
                {/* 1. Provider Status */}
                <div className="p-3.5 bg-slate-950/50 border border-slate-800 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                      <Radio className="w-3 h-3 text-emerald-400" /> Estado del Proveedor
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        !data.providerStatus.isSimulated
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {!data.providerStatus.isSimulated ? 'API REAL CONECTADA' : 'MOTOR SIMULADO FALLBACK'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                    <div>
                      <span className="text-slate-500 block">Nombre Proveedor:</span>
                      <span className="text-slate-200 font-semibold">{data.providerStatus.providerName}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Modo Configurado:</span>
                      <span className="text-amber-400 font-bold">{data.providerStatus.mode}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">API Key Configurada:</span>
                      <span className={data.providerStatus.apiConfigured ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
                        {data.providerStatus.apiConfigured ? 'Sí (FOOTBALL_DATA_API_KEY)' : 'No detectada'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Caché Activa:</span>
                      <span className="text-slate-200 font-semibold">
                        {data.providerStatus.cacheHit ? `Sí (${data.totalCachedMatches} partidos)` : 'No'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 1.6 Individual Providers Status Audit */}
                {data.providerMetas && data.providerMetas.length > 0 && (
                  <div className="p-3.5 bg-slate-950/50 border border-slate-800 rounded-xl space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                        <Layers className="w-3 h-3 text-cyan-400" /> Auditoría Individual de Proveedores (7 MultiSource Engines)
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">DQI Provenance Audit</span>
                    </div>

                    <div className="space-y-2 pt-1">
                      {data.providerMetas.map((prov, provIdx) => {
                        const isConnected = prov.status === 'CONNECTED' || prov.status === 'ACTIVE';
                        const isWaitingApiKey = prov.status === 'WAITING_API_KEY';
                        const isRateLimited = prov.status === 'RATE_LIMITED';
                        const isError = prov.status === 'ERROR' || prov.status === 'DEGRADED';
                        
                        let badgeClass = 'bg-amber-500/20 text-amber-300 border-amber-500/30';
                        let badgeText = 'FALLBACK';

                        if (isConnected) {
                          badgeClass = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
                          badgeText = 'CONNECTED';
                        } else if (isWaitingApiKey) {
                          badgeClass = 'bg-amber-500/20 text-amber-300 border-amber-500/30';
                          badgeText = 'WAITING_API_KEY';
                        } else if (isRateLimited) {
                          badgeClass = 'bg-orange-500/20 text-orange-300 border-orange-500/30';
                          badgeText = 'RATE LIMITED';
                        } else if (isError) {
                          badgeClass = 'bg-rose-500/20 text-rose-300 border-rose-500/30';
                          badgeText = 'ERROR';
                        }

                        return (
                          <div key={prov.id ? `prov-${prov.id}-${provIdx}` : `prov-idx-${provIdx}`} className="p-2.5 bg-slate-900/90 border border-slate-800 rounded-lg flex flex-col gap-1 text-[11px]">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-white flex items-center gap-1.5">
                                <span>{prov.name}</span>
                                <span className="text-[9.5px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 font-mono">{prov.type}</span>
                              </span>
                              <span className={`px-2 py-0.5 rounded text-[9.5px] font-mono font-bold border ${badgeClass}`}>
                                {badgeText}
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-400 leading-tight">{prov.description}</p>
                            <div className="flex items-center justify-between text-[9.5px] text-slate-500 font-mono pt-0.5">
                              <span>Calidad DQI: <strong className={prov.qualityScore > 70 ? 'text-emerald-400' : 'text-slate-400'}>{prov.qualityScore}/100</strong></span>
                              <span>ID: {prov.id}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                {data.oddsDiagnostics && (
                  <div className="p-3.5 bg-slate-950/50 border border-amber-500/30 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                        <Radio className="w-3 h-3 text-amber-400" /> Ingesta de Cuotas Reales (The Odds API / API-Football)
                      </span>
                      {(() => {
                        const status = data.oddsDiagnostics.status || (
                          data.oddsDiagnostics.apiKeysConfigured.theOddsApi || data.oddsDiagnostics.apiKeysConfigured.apiFootball
                            ? 'CONNECTED'
                            : 'WAITING_API_KEY'
                        );
                        let badgeClass = 'bg-amber-500/20 text-amber-300 border-amber-500/30';
                        if (status === 'CONNECTED') badgeClass = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
                        else if (status === 'RATE_LIMITED') badgeClass = 'bg-orange-500/20 text-orange-300 border-orange-500/30';
                        else if (status === 'ERROR') badgeClass = 'bg-rose-500/20 text-rose-300 border-rose-500/30';

                        return (
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono border ${badgeClass}`}>
                            {status === 'RATE_LIMITED' ? 'RATE LIMITED' : status}
                          </span>
                        );
                      })()}
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                      <div>
                        <span className="text-slate-500 block">THE_ODDS_API_KEY:</span>
                        <span className={data.oddsDiagnostics.apiKeysConfigured.theOddsApi ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
                          {data.oddsDiagnostics.apiKeysConfigured.theOddsApi ? 'Configurada (500 req/mes)' : 'No detectada'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">API_FOOTBALL_KEY:</span>
                        <span className={data.oddsDiagnostics.apiKeysConfigured.apiFootball ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
                          {data.oddsDiagnostics.apiKeysConfigured.apiFootball ? 'Configurada' : 'No detectada'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Cuota Restante The Odds API:</span>
                        <span className="text-amber-300 font-bold">
                          {data.oddsDiagnostics.quotaStats.remainingRequests !== null
                            ? `${data.oddsDiagnostics.quotaStats.remainingRequests} solicitudes`
                            : 'Pendiente de llamada'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Caché de Cuotas TTL:</span>
                        <span className="text-cyan-300 font-semibold">
                          20 min ({data.oddsDiagnostics.cacheStats.matchOddsCached} partidos en caché)
                        </span>
                      </div>
                    </div>

                    <div className="p-2 bg-slate-900 rounded border border-slate-800 text-[10.5px] mt-1">
                      <span className="text-slate-400 block font-bold mb-0.5">Estado Ingesta Cuotas:</span>
                      <span className={data.oddsDiagnostics.lastCallStatus.success ? 'text-emerald-300' : 'text-amber-300'}>
                        {data.oddsDiagnostics.lastCallStatus.message}
                      </span>
                    </div>

                    <div className="p-2 bg-amber-500/10 border border-amber-500/20 rounded text-[10px] text-amber-200/90 leading-tight">
                      <strong className="block text-amber-300 mb-0.5">Regla de Seguridad Activa:</strong>
                      {data.oddsDiagnostics.safetyEnforcement.description}
                    </div>
                  </div>
                )}

                {/* 2. Last API Request URL, HTTP Status & Parameters */}
                <div className="p-3.5 bg-slate-950/50 border border-slate-800 rounded-xl space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                      <Database className="w-3 h-3 text-blue-400" /> Inspección de Endpoint & Parámetros
                    </span>
                    {data.lastHttpStatusCode && (
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        data.lastHttpStatusCode === 200
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      }`}>
                        HTTP {data.lastHttpStatusCode}
                      </span>
                    )}
                  </div>

                  <div className="text-[11px] space-y-2">
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase tracking-wider font-bold">Endpoint Exacto Invocado:</span>
                      <div className="p-2 bg-slate-950 border border-slate-800 rounded font-mono text-[10.5px] text-cyan-300 break-all">
                        {data.lastExactUrlCalled || 'https://api.football-data.org/v4/matches'}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-[10.5px]">
                      <div className="p-2 bg-slate-900 rounded border border-slate-800">
                        <span className="text-slate-500 block text-[9.5px]">dateFrom:</span>
                        <span className="text-slate-200 font-mono font-semibold">{data.lastRequestParams?.dateFrom || 'N/A'}</span>
                      </div>
                      <div className="p-2 bg-slate-900 rounded border border-slate-800">
                        <span className="text-slate-500 block text-[9.5px]">dateTo:</span>
                        <span className="text-slate-200 font-mono font-semibold">{data.lastRequestParams?.dateTo || 'N/A'}</span>
                      </div>
                      <div className="p-2 bg-slate-900 rounded border border-slate-800">
                        <span className="text-slate-500 block text-[9.5px]">competitions:</span>
                        <span className="text-amber-300 font-mono font-semibold">{data.lastRequestParams?.competitions || 'TODAS (por defecto)'}</span>
                      </div>
                    </div>

                    <div className="p-2 bg-slate-900 rounded border border-slate-800 text-[10.5px]">
                      <span className="text-slate-400 block font-bold mb-0.5">Estado de la Respuesta:</span>
                      <span className={data.lastFetchStatus.success ? 'text-emerald-300' : 'text-amber-300'}>
                        {data.lastFetchStatus.message}
                      </span>
                    </div>

                    {data.lastResponseBodyRaw && (
                      <div>
                        <button
                          onClick={() => setShowRawBody(!showRawBody)}
                          className="text-[10px] text-amber-400 hover:underline flex items-center gap-1 font-bold cursor-pointer"
                        >
                          <span>{showRawBody ? 'Ocultar Raw Response Body API' : 'Ver Raw Response Body JSON'}</span>
                          {showRawBody ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                        </button>
                        {showRawBody && (
                          <pre className="mt-1.5 p-3 bg-slate-950 border border-slate-800 rounded text-[9.5px] text-slate-300 font-mono max-h-48 overflow-y-auto whitespace-pre-wrap break-all">
                            {typeof data.lastResponseBodyRaw === 'object'
                              ? JSON.stringify(data.lastResponseBodyRaw, null, 2)
                              : String(data.lastResponseBodyRaw)}
                          </pre>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* 3. Probe Test Suite for Endpoints & Individual Competitions */}
                <div className="p-3.5 bg-slate-950/50 border border-slate-800 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                        <Bug className="w-3 h-3 text-amber-400" /> Diagnóstico Avanzado de Competiciones (PL, BSA, CL, SA, PD)
                      </span>
                      <p className="text-[10px] text-slate-500">Prueba individual de endpoints y rangos de fechas</p>
                    </div>
                    <button
                      onClick={handleRunProbe}
                      disabled={runningProbe}
                      className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-[10.5px] transition-all disabled:opacity-50 flex items-center gap-1.5 shadow-md shadow-amber-500/20 cursor-pointer"
                    >
                      <RefreshCw className={`w-3 h-3 ${runningProbe ? 'animate-spin' : ''}`} />
                      <span>{runningProbe ? 'Ejecutando...' : 'Ejecutar Diagnóstico'}</span>
                    </button>
                  </div>

                  {data.probeResults && data.probeResults.length > 0 ? (
                    <div className="space-y-2 pt-1 max-h-60 overflow-y-auto pr-1">
                      {data.probeResults.map((probe, idx) => (
                        <div key={`probe-${probe.name || ''}-${idx}`} className="p-2.5 bg-slate-900/90 border border-slate-800 rounded-lg space-y-1.5 text-[10.5px]">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-white flex items-center gap-1.5">
                              <span>{probe.name}</span>
                              <span className="text-[9px] text-slate-400 font-mono">({probe.fixturesCount} partidos)</span>
                            </span>
                            <span className={`px-2 py-0.5 rounded font-mono font-bold text-[9.5px] ${
                              probe.httpStatus === 200
                                ? probe.fixturesCount > 0 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-blue-500/20 text-blue-300'
                                : probe.httpStatus === 403 ? 'bg-amber-500/20 text-amber-300' : 'bg-rose-500/20 text-rose-300'
                            }`}>
                              HTTP {probe.httpStatus || 'ERR'}
                            </span>
                          </div>
                          <div className="font-mono text-[9.5px] text-cyan-400 truncate">{probe.url}</div>
                          <div className={`p-1.5 rounded text-[10px] leading-tight ${
                            probe.httpStatus === 200
                              ? probe.fixturesCount > 0 ? 'bg-emerald-950/40 text-emerald-300 border border-emerald-800/40' : 'bg-slate-950 text-slate-300 border border-slate-800'
                              : probe.httpStatus === 403 ? 'bg-amber-950/40 text-amber-300 border border-amber-800/40' : 'bg-rose-950/40 text-rose-300 border border-rose-800/40'
                          }`}>
                            <span className="font-bold block mb-0.5">Diagnóstico:</span>
                            {probe.diagnosis}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-3 bg-slate-900/40 border border-slate-800/80 rounded-lg text-slate-400 text-center text-[10.5px]">
                      Haz clic en <strong className="text-amber-400">"Ejecutar Diagnóstico"</strong> para probar endpoints individuales (PL, BSA, CL, SA, PD) y diferentes rangos de fecha.
                    </div>
                  )}
                </div>

                {/* 3. Number of Fixtures & Competition Codes Received */}
                <div className="p-3.5 bg-slate-950/50 border border-slate-800 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                      <Layers className="w-3 h-3 text-indigo-400" /> Métricas & Códigos de Competición
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="p-2.5 bg-slate-900/80 rounded-lg border border-slate-800 flex flex-col justify-center">
                      <span className="text-slate-400 text-[10px]">Fixtures de Football-Data.org:</span>
                      <span className="text-xl font-bold text-emerald-400 font-mono">
                        {data.fixturesReceivedCount}
                      </span>
                    </div>
                    <div className="p-2.5 bg-slate-900/80 rounded-lg border border-slate-800 flex flex-col justify-center">
                      <span className="text-slate-400 text-[10px]">Total Partidos en Caché:</span>
                      <span className="text-xl font-bold text-blue-400 font-mono">
                        {data.totalCachedMatches}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2">
                    <span className="text-slate-400 text-[10px] block mb-1">Códigos de Competición Recibidos:</span>
                    {data.competitionCodes && data.competitionCodes.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {data.competitionCodes.map((code, idx) => (
                          <span
                            key={`comp-code-${code}-${idx}`}
                            className="px-2 py-0.5 bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 rounded font-mono text-[10px] font-bold"
                          >
                            {code}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-slate-500 italic text-[11px]">
                        Sin códigos de competición directos (los partidos de fallback se agrupan en ligas mapped).
                      </span>
                    )}
                  </div>
                </div>

                {/* 4. First 5 Real Fixtures from API */}
                <div className="p-3.5 bg-slate-950/50 border border-slate-800 rounded-xl space-y-2">
                  <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                    <Code className="w-3 h-3 text-cyan-400" /> Primeros 5 Partidos Reales de la API
                  </span>

                  {data.first5RealFixtures && data.first5RealFixtures.length > 0 ? (
                    <div className="space-y-1.5 pt-1">
                      {data.first5RealFixtures.map((fix, fixIdx) => (
                        <div
                          key={fix.id ? `fix-${fix.id}-${fixIdx}` : `fix-idx-${fixIdx}`}
                          className="p-2 bg-slate-900/90 border border-slate-800 rounded-lg flex items-center justify-between text-[11px]"
                        >
                          <div className="space-y-0.5">
                            <div className="font-bold text-white">
                              {fix.homeTeam} <span className="text-slate-500">vs</span> {fix.awayTeam}
                            </div>
                            <div className="text-[10px] text-slate-400 flex items-center gap-2">
                              <span className="text-cyan-400 font-semibold">{fix.league}</span>
                              <span>•</span>
                              <span>{fix.matchDate}</span>
                            </div>
                          </div>
                          <span className="px-1.5 py-0.5 bg-emerald-500/20 text-emerald-300 rounded text-[9.5px] font-mono">
                            {fix.dataOrigin}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-3 bg-slate-900/50 border border-slate-800/80 rounded-lg text-slate-400 text-center text-[11px]">
                      0 partidos con origen <code className="text-amber-300">REAL_API</code>.
                      <br />
                      <span className="text-slate-500 text-[10px]">
                        (La API externa no retornó partidos o devolvió respuesta vacía. Se muestran datos simulados.)
                      </span>
                    </div>
                  )}
                </div>

                {/* 5. Selected Match in Cache Status */}
                <div className="p-3.5 bg-slate-950/50 border border-slate-800 rounded-xl space-y-2">
                  <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Partido Seleccionado en Caché
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                    <div>
                      <span className="text-slate-500 block">ID Seleccionado:</span>
                      <span className="text-white font-mono">{data.selectedMatchInfo.id || 'Ninguno'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">¿Existe en Caché?</span>
                      <span className={data.selectedMatchInfo.existsInCache ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                        {data.selectedMatchInfo.existsInCache ? 'Sí' : 'No'}
                      </span>
                    </div>
                    {data.selectedMatchInfo.existsInCache && (
                      <>
                        <div>
                          <span className="text-slate-500 block">Origen de Datos:</span>
                          <span className="text-amber-300 font-semibold">{data.selectedMatchInfo.origin}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Partido:</span>
                          <span className="text-slate-200">
                            {data.selectedMatchInfo.homeTeam} vs {data.selectedMatchInfo.awayTeam}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Footer */}
          <div className="px-5 py-2.5 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
            <span>ModuBet IA Debugging Utility</span>
            <button
              onClick={() => setIsOpen(false)}
              className="text-amber-400 hover:underline cursor-pointer font-bold"
            >
              Ocultar Panel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
