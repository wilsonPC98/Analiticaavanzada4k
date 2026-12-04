import { useEffect } from 'react';
import { X, ArrowRight } from 'lucide-react';
import {
  DEFAULT_MODULES,
  EnrichedStudent,
  ModuleDefinition,
  ModuleKey,
  PASSING_THRESHOLD,
  getTopRankBadgeClass,
} from '../data/students';
import { SortDirection, SortField, StatusFilter } from './GradesTable';

export type KpiModalType = 'cohort' | 'approved' | 'bestModule' | 'alert' | 'topN';

export interface KpiModalPayload {
  type: KpiModalType;
  title: string;
  subtitle: string;
  highlightValue: string;
  highlightLabel: string;
  students: EnrichedStudent[];
  focusModule?: ModuleKey;
  targetFilter: StatusFilter;
  targetSortField: SortField;
  targetSortDir: SortDirection;
}

interface KpiDetailModalProps {
  payload: KpiModalPayload | null;
  modules?: ModuleDefinition[];
  topCount: number;
  onClose: () => void;
  onOpenInFullList: (payload: KpiModalPayload) => void;
}

export function KpiDetailModal({
  payload,
  modules = DEFAULT_MODULES,
  topCount,
  onClose,
  onOpenInFullList,
}: KpiDetailModalProps) {
  useEffect(() => {
    if (!payload) return;
    const handleEsc = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [payload, onClose]);

  if (!payload) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-sm p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kpi-modal-title"
      onClick={onClose}
    >
      <div
        className="glass-panel w-full max-w-5xl rounded-3xl p-5 sm:p-6 max-h-[88vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200/80 min-w-0">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-blue-700">
              Lista detallada · {payload.students.length}{' '}
              {payload.students.length === 1 ? 'estudiante' : 'estudiantes'}
            </p>
            <h2
              id="kpi-modal-title"
              className="font-display mt-0.5 text-lg sm:text-xl font-bold text-slate-950 break-words"
            >
              {payload.title}
            </h2>
            <p className="mt-0.5 text-xs font-medium text-slate-700">{payload.subtitle}</p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="neu-raised hidden sm:block rounded-2xl px-4 py-2 text-right">
              <span className="block text-[11px] font-semibold text-slate-600">
                {payload.highlightLabel}
              </span>
              <span className="font-mono-tabular text-lg font-bold text-slate-950">
                {payload.highlightValue}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar ventana"
              className="neu-control flex h-9 w-9 items-center justify-center rounded-xl text-slate-800 hover:text-slate-950 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-4 flex-1 min-h-0 overflow-auto rounded-2xl border border-slate-200/85 bg-white/80">
          {payload.students.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm font-medium text-slate-700">
              No hay estudiantes en este grupo por el momento.
            </div>
          ) : (
            <table className="w-full border-collapse text-left">
              <thead className="sticky top-0 z-10 bg-slate-100/95 backdrop-blur-sm border-b border-slate-200/90 text-xs font-semibold text-slate-700">
                <tr>
                  <th className="py-2.5 pl-4 pr-2 whitespace-nowrap">Lugar</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Estudiante</th>
                  {modules.map((mod) => (
                    <th
                      key={mod.key}
                      className={`py-2.5 px-2.5 text-right whitespace-nowrap ${
                        payload.focusModule === mod.key ? 'text-blue-700 font-bold' : ''
                      }`}
                    >
                      {mod.shortLabel}
                    </th>
                  ))}
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Promedio</th>
                  <th className="py-2.5 pl-3 pr-4 text-right whitespace-nowrap">Resultado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 text-xs sm:text-sm">
                {payload.students.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/90 transition-colors">
                    <td className="py-2.5 pl-4 pr-2 font-mono-tabular text-xs font-bold whitespace-nowrap">
                      {student.isTopN ? (
                        <span
                          className={`inline-flex h-6 min-w-7 items-center justify-center rounded-lg px-1.5 text-[11px] font-bold ${getTopRankBadgeClass(
                            student.rank
                          )}`}
                        >
                          #{student.rank}
                        </span>
                      ) : (
                        <span className="text-slate-700">#{student.rank}</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap font-semibold text-slate-950">
                      {student.fullName}
                    </td>
                    {modules.map((mod) => {
                      const val = student.grades[mod.key] ?? 0;
                      const isLow = val < PASSING_THRESHOLD;
                      const is100 = val === 100;
                      const isFocused = payload.focusModule === mod.key;
                      return (
                        <td
                          key={mod.key}
                          className={`py-2.5 px-2.5 text-right font-mono-tabular text-xs whitespace-nowrap ${
                            isFocused ? 'bg-blue-50/70' : ''
                          }`}
                        >
                          <span
                            className={`inline-block rounded-md px-1.5 py-0.5 ${
                              isLow
                                ? 'bg-rose-100 text-rose-800 font-bold'
                                : is100
                                ? 'bg-emerald-100 text-emerald-800 font-bold'
                                : 'text-slate-950 font-semibold'
                            }`}
                          >
                            {val}
                          </span>
                        </td>
                      );
                    })}
                    <td className="py-2.5 px-3 text-right font-mono-tabular font-bold text-slate-950 whitespace-nowrap">
                      {student.average.toFixed(2)}
                    </td>
                    <td className="py-2.5 pl-3 pr-4 text-right whitespace-nowrap text-xs">
                      {student.isFullyApproved ? (
                        <span className="font-semibold text-emerald-700">
                          {student.isTopN ? `Pasó · Top ${topCount}` : 'Aprobó todo'}
                        </span>
                      ) : (
                        <span className="font-bold text-rose-700">
                          Necesita apoyo ({student.failedModules.length}{' '}
                          {student.failedModules.length === 1 ? 'nota' : 'notas'} &lt;{' '}
                          {PASSING_THRESHOLD})
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-medium text-slate-700">
            Verde: 100 · Negro: 80 a 99 · Rojo: menor de 80
          </span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="neu-control rounded-xl px-4 py-2 text-xs font-semibold text-slate-800 hover:text-slate-950 cursor-pointer"
            >
              Cerrar
            </button>
            <button
              type="button"
              onClick={() => onOpenInFullList(payload)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
            >
              <span>Ver en la lista completa</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
