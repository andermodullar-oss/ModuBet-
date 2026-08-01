import React, { useState } from 'react';
import { HistoryItem } from '../types/index.js';
import { History, CheckCircle2, XCircle, Clock, Eye, Sparkles, Trophy, Calendar } from 'lucide-react';

interface HistoryModuleProps {
  historyItems: HistoryItem[];
}

export const HistoryModule: React.FC<HistoryModuleProps> = ({ historyItems }) => {
  const [filter, setFilter] = useState<'ALL' | 'WON' | 'LOST' | 'PENDING'>('ALL');
  const [selectedReportItem, setSelectedReportItem] = useState<HistoryItem | null>(null);

  const filteredItems = historyItems.filter(item => {
    if (filter === 'ALL') return true;
    return item.status === filter;
  });

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight flex items-center space-x-2">
            <History className="w-6 h-6 text-emerald-400" />
            <span>Historial de Predicciones & Informes IA</span>
          </h1>
          <p className="text-slate-400 text-xs">
            Registro auditable de todas las recomendaciones generadas por ModuBet IA con su estado de verificación.
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800 p-1.5 rounded-xl overflow-x-auto">
        {(['ALL', 'WON', 'LOST', 'PENDING'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              filter === f
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {f === 'ALL' && `Todos (${historyItems.length})`}
            {f === 'WON' && `Ganadas (${historyItems.filter(i => i.status === 'WON').length})`}
            {f === 'LOST' && `Perdidas (${historyItems.filter(i => i.status === 'LOST').length})`}
            {f === 'PENDING' && `Pendientes (${historyItems.filter(i => i.status === 'PENDING').length})`}
          </button>
        ))}
      </div>

      {/* History Items List */}
      {filteredItems.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-2">
          <History className="w-10 h-10 text-slate-600 mx-auto" />
          <p className="text-slate-400 text-xs font-semibold">No se encontraron registros en el historial con este filtro.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map(item => (
            <div
              key={item.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-300">{item.league}</span>
                  <span className="text-slate-500 font-mono text-[11px] flex items-center space-x-1">
                    <Calendar className="w-3 h-3 inline" />
                    <span>{item.matchDate}</span>
                  </span>
                </div>

                <div className="flex items-center justify-between py-1">
                  <span className="font-extrabold text-slate-100 text-sm">{item.homeTeam}</span>
                  <span className="text-xs font-bold text-slate-500">vs</span>
                  <span className="font-extrabold text-slate-100 text-sm">{item.awayTeam}</span>
                </div>

                {/* Pick Banner */}
                <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-3 flex items-center justify-between text-xs">
                  <div>
                    <div className="text-[10px] text-slate-500 font-medium">Mercado / Pick Recomendado</div>
                    <div className="font-bold text-emerald-400 text-sm">{item.pick}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-slate-500 font-medium">Cuota</div>
                    <div className="font-mono font-bold text-slate-200">@{item.odds}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <div className="flex items-center space-x-1 text-slate-400">
                    <span>Confianza:</span>
                    <span className="font-mono font-bold text-emerald-400">
                      {item.confidence > 10 ? `${item.confidence}%` : `${item.confidence * 10}%`}
                    </span>
                  </div>

                  {/* Status Badge */}
                  <div>
                    {item.status === 'WON' && (
                      <span className="flex items-center space-x-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>GANADA {item.actualScore ? `(${item.actualScore})` : ''}</span>
                      </span>
                    )}
                    {item.status === 'LOST' && (
                      <span className="flex items-center space-x-1 text-[11px] font-bold text-red-400 bg-red-500/10 border border-red-500/30 px-2.5 py-0.5 rounded-full">
                        <XCircle className="w-3.5 h-3.5" />
                        <span>PERDIDA {item.actualScore ? `(${item.actualScore})` : ''}</span>
                      </span>
                    )}
                    {item.status === 'PENDING' && (
                      <span className="flex items-center space-x-1 text-[11px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2.5 py-0.5 rounded-full">
                        <Clock className="w-3.5 h-3.5" />
                        <span>PENDIENTE</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* View Full Report Button */}
              {item.analysisReport && (
                <button
                  onClick={() => setSelectedReportItem(item)}
                  className="w-full mt-3 flex items-center justify-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold py-2 rounded-xl text-xs transition-all border border-slate-700 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Ver Informe Completo IA</span>
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal View for Full Historical Report */}
      {selectedReportItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-extrabold text-slate-100 text-base">
                  {selectedReportItem.homeTeam} vs {selectedReportItem.awayTeam}
                </h3>
                <p className="text-xs text-slate-400">{selectedReportItem.league} • {selectedReportItem.matchDate}</p>
              </div>
              <button
                onClick={() => setSelectedReportItem(null)}
                className="text-slate-400 hover:text-slate-100 p-1 font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <strong className="text-emerald-400">Mercado Elegido:</strong> {selectedReportItem.pick} (@{selectedReportItem.odds})
              </div>
              <div>
                <strong className="text-slate-100 block mb-1">Contexto & Resumen:</strong>
                <p>{selectedReportItem.analysisReport.matchOverview}</p>
              </div>
              <div>
                <strong className="text-slate-100 block mb-1">Punto de Choque Táctico:</strong>
                <p>{selectedReportItem.analysisReport.tacticalBreakdown?.keyTacticalClash}</p>
              </div>
              <div>
                <strong className="text-slate-100 block mb-1">Justificación del Modelo:</strong>
                <p>{selectedReportItem.analysisReport.topOpportunity?.aiRationale || selectedReportItem.analysisReport.verdict}</p>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedReportItem(null)}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs"
              >
                Cerrar Informe
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
