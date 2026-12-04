import { useState, useMemo, useEffect, KeyboardEvent } from 'react';
import {
  Search,
  X,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  FileSpreadsheet,
  Pencil,
  MonitorDown,
} from 'lucide-react';
import {
  DEFAULT_MODULES,
  EnrichedStudent,
  ModuleDefinition,
  ModuleKey,
  PASSING_THRESHOLD,
  getTopRankBadgeClass,
} from '../data/students';
import { GradeDonutChart } from './GradeDonutChart';
import { TourTargetId } from './GuidedTour';

export type StatusFilter = 'all' | 'top5' | 'approved' | 'alert';
export type SortField = 'rank' | 'nombre' | 'apellido' | ModuleKey | 'average';
export type SortDirection = 'asc' | 'desc';

interface GradesTableProps {
  students: EnrichedStudent[];
  modules?: ModuleDefinition[];
  topCount: number;
  selectedStudentId: string;
  filter: StatusFilter;
  sortField: SortField;
  sortDir: SortDirection;
  hasModifications: boolean;
  isDemoMode?: boolean;
  activeTourTarget?: TourTargetId | null;
  onFilterChange: (filter: StatusFilter) => void;
  onSortChange: (field: SortField, dir: SortDirection) => void;
  onSelectStudent: (id: string) => void;
  onUpdateGrade: (studentId: string, moduleKey: ModuleKey, newValue: number) => void;
  onResetGrades: () => void;
  onNavigateExcel: () => void;
  onRequestAppDownload: () => void;
}

export function GradesTable({
  students,
  modules = DEFAULT_MODULES,
  topCount,
  selectedStudentId,
  filter,
  sortField,
  sortDir,
  hasModifications,
  isDemoMode = true,
  activeTourTarget = null,
  onFilterChange,
  onSortChange,
  onSelectStudent,
  onUpdateGrade,
  onResetGrades,
  onNavigateExcel,
  onRequestAppDownload,
}: GradesTableProps) {
  const activeModules = modules.length > 0 ? modules : DEFAULT_MODULES;
  const [search, setSearch] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [editingCell, setEditingCell] = useState<{
    studentId: string;
    moduleKey: ModuleKey;
  } | null>(null);
  const [draftValue, setDraftValue] = useState('');

  useEffect(() => {
    if (!confirmReset) return;
    const timer = window.setTimeout(() => setConfirmReset(false), 4500);
    return () => window.clearTimeout(timer);
  }, [confirmReset]);

  const counts = useMemo(() => {
    const approved = students.filter((s) => s.isFullyApproved).length;
    const alert = students.length - approved;
    return {
      all: students.length,
      top5: Math.min(topCount, students.length),
      approved,
      alert,
    };
  }, [students, topCount]);

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = students.filter((s) => {
      if (filter === 'top5' && !s.isTopN) return false;
      if (filter === 'approved' && !s.isFullyApproved) return false;
      if (filter === 'alert' && s.isFullyApproved) return false;

      if (!q) return true;
      return (
        s.nombre.toLowerCase().includes(q) ||
        s.apellido.toLowerCase().includes(q) ||
        s.fullName.toLowerCase().includes(q)
      );
    });

    const sorted = [...list].sort((a, b) => {
      let comparison = 0;
      if (sortField === 'rank') comparison = a.rank - b.rank;
      else if (sortField === 'average') comparison = a.average - b.average;
      else if (sortField === 'nombre') comparison = a.nombre.localeCompare(b.nombre, 'es');
      else if (sortField === 'apellido') comparison = a.apellido.localeCompare(b.apellido, 'es');
      else comparison = (a.grades[sortField] ?? 0) - (b.grades[sortField] ?? 0);

      return sortDir === 'asc' ? comparison : -comparison;
    });

    return sorted;
  }, [students, search, filter, sortField, sortDir]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      onSortChange(field, sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      const defaultDir: SortDirection =
        field === 'nombre' || field === 'apellido' || field === 'rank' ? 'asc' : 'desc';
      onSortChange(field, defaultDir);
    }
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3 w-3 text-slate-600" aria-hidden="true" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3 w-3 text-blue-700" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3 w-3 text-blue-700" aria-hidden="true" />
    );
  };

  const startEdit = (studentId: string, moduleKey: ModuleKey, currentValue: number) => {
    if (isDemoMode) {
      onRequestAppDownload();
      return;
    }
    setEditingCell({ studentId, moduleKey });
    setDraftValue(String(currentValue));
  };

  const commitEdit = () => {
    if (!editingCell) return;
    const parsed = Number(draftValue);
    if (!Number.isNaN(parsed) && draftValue.trim() !== '') {
      const clamped = Math.max(0, Math.min(100, Math.round(parsed)));
      onUpdateGrade(editingCell.studentId, editingCell.moduleKey, clamped);
    }
    setEditingCell(null);
  };

  const cancelEdit = () => {
    setEditingCell(null);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitEdit();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancelEdit();
    }
  };

  const filterTabs: { id: StatusFilter; label: string; count: number }[] = [
    { id: 'all', label: 'Todos', count: counts.all },
    { id: 'top5', label: `Top ${topCount}`, count: counts.top5 },
    { id: 'approved', label: 'Aprobaron todo', count: counts.approved },
    { id: 'alert', label: 'Necesitan apoyo', count: counts.alert },
  ];

  return (
    <section id="calificaciones" className="space-y-5">
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 items-stretch">
        <div className="glass-panel rounded-3xl p-5 sm:p-6 xl:col-span-7 flex flex-col justify-between min-w-0 overflow-hidden">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-950">
              Lista Completa de Estudiantes y Notas
            </h1>
            <p className="mt-1 text-sm text-slate-700">
              {isDemoMode
                ? 'Estás explorando un ejemplo de muestra. Puedes buscar, filtrar y ordenar, y al descargar la App podrás cambiar notas y pegar tu grupo real desde Excel.'
                : 'Haz clic encima de cualquier nota para cambiarla al momento, o entra a «Escribir o Pegar Notas» si quieres copiar una lista entera desde Excel.'}
            </p>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-200/70 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <span className="h-3.5 w-3.5 rounded-sm bg-emerald-600 shrink-0" aria-hidden="true" />
              <div>
                <span className="block font-semibold text-emerald-800">100 puntos</span>
                <span className="text-slate-700">Verde · Nota excelente</span>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="h-3.5 w-3.5 rounded-sm bg-slate-950 shrink-0" aria-hidden="true" />
              <div>
                <span className="block font-semibold text-slate-950">80 a 99 puntos</span>
                <span className="text-slate-700">Negro · Nota aprobada</span>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="h-3.5 w-3.5 rounded-sm bg-rose-600 shrink-0" aria-hidden="true" />
              <div>
                <span className="block font-semibold text-rose-800">Menos de 80</span>
                <span className="text-slate-700">Rojo · Necesita apoyo</span>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            {isDemoMode ? (
              <button
                type="button"
                onClick={onRequestAppDownload}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_16px_-4px_rgba(37,99,235,0.45)] hover:bg-blue-700 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                <MonitorDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Descargar App para editar o cargar tu grupo</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onNavigateExcel}
                  className="neu-control inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-900 hover:text-blue-700 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  <span>Escribir o pegar en tabla tipo Excel</span>
                </button>

                {hasModifications && (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (!confirmReset) {
                          setConfirmReset(true);
                          return;
                        }
                        setConfirmReset(false);
                        onResetGrades();
                      }}
                      className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 transition-colors ${
                        confirmReset
                          ? 'bg-rose-600 text-white hover:bg-rose-700 font-semibold'
                          : 'neu-control text-rose-700 hover:text-rose-900'
                      }`}
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{confirmReset ? '¿Confirmar vaciar lista?' : 'Vaciar lista'}</span>
                    </button>
                    {confirmReset && (
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="neu-control rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-700 hover:text-slate-950 cursor-pointer"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-5 sm:p-6 xl:col-span-5 min-w-0 overflow-hidden">
          <GradeDonutChart
            students={filteredAndSorted}
            modules={activeModules}
            title="Resumen de notas mostradas"
            subtitle={`Viendo ${filteredAndSorted.length} de ${students.length} estudiantes (${filteredAndSorted.length * activeModules.length} notas)`}
            compact
          />
        </div>
      </div>

      {/* Tabla de Calificaciones */}
      <div
        data-tour-target="full-table"
        className="glass-panel rounded-3xl overflow-hidden"
      >
        <div className="p-4 sm:p-5 border-b border-slate-200/70 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="neu-inset relative flex items-center rounded-xl px-3.5 py-2 w-full lg:max-w-sm">
            <Search className="h-4 w-4 text-slate-600 shrink-0 mr-2.5" aria-hidden="true" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nombre o apellido..."
              aria-label="Buscar estudiante por nombre o apellido"
              className="w-full bg-transparent text-sm text-slate-950 placeholder:text-slate-600 focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Limpiar búsqueda"
                className="ml-2 rounded-md p-0.5 text-slate-600 hover:text-slate-950 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filtrar estudiantes por estado"
              className="neu-inset inline-flex flex-wrap items-center rounded-xl p-1 gap-0.5"
            >
              {filterTabs.map((tab) => {
                const isActive = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onFilterChange(tab.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all duration-150 ${
                      isActive
                        ? 'bg-white text-slate-950 shadow-sm font-semibold'
                        : 'text-slate-700 hover:text-slate-950'
                    }`}
                  >
                    {tab.label} ({tab.count})
                  </button>
                );
              })}
            </div>

            <span className="text-xs font-medium text-slate-700 font-mono-tabular whitespace-nowrap">
              {filteredAndSorted.length} de {students.length} estudiantes
            </span>
          </div>
        </div>

        {students.length === 0 ? (
          <div className="py-14 px-6 text-center space-y-3">
            <FileSpreadsheet className="h-9 w-9 text-blue-600 mx-auto" aria-hidden="true" />
            <p className="font-display text-base font-semibold text-slate-950">
              Todavía no has cargado estudiantes
            </p>
            <p className="text-sm text-slate-700 max-w-md mx-auto">
              Entra a «Escribir o Pegar Notas» para pegar tu lista desde Excel con Ctrl+V o agregar a tus alumnos uno por uno.
            </p>
            <button
              type="button"
              onClick={onNavigateExcel}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ir a Escribir o Pegar Notas</span>
            </button>
          </div>
        ) : filteredAndSorted.length === 0 ? (
          <div className="py-14 px-6 text-center space-y-3">
            <p className="font-display text-base font-semibold text-slate-900">
              No se encontró ningún estudiante con ese nombre
            </p>
            <p className="text-sm text-slate-700">
              Borra el texto del buscador o toca «Todos» para ver la lista completa.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                onFilterChange('all');
              }}
              className="neu-control inline-flex items-center rounded-xl px-4 py-2 text-xs font-semibold text-slate-900 cursor-pointer"
            >
              Ver todos
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200/80 bg-white/65 text-[11px] font-semibold tracking-wide text-slate-700">
                  <th className="py-3 pl-5 pr-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleSort('rank')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                    >
                      <span>Lugar</span>
                      {renderSortIcon('rank')}
                    </button>
                  </th>
                  <th className="py-3 px-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleSort('nombre')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                    >
                      <span>Nombre</span>
                      {renderSortIcon('nombre')}
                    </button>
                  </th>
                  <th className="py-3 px-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleSort('apellido')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                    >
                      <span>Apellido(s)</span>
                      {renderSortIcon('apellido')}
                    </button>
                  </th>
                  {activeModules.map((mod) => (
                    <th key={mod.key} className="py-3 px-2.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => toggleSort(mod.key)}
                        className="inline-flex items-center justify-end gap-1 hover:text-slate-900 cursor-pointer"
                      >
                        <span>{mod.label}</span>
                        {renderSortIcon(mod.key)}
                      </button>
                    </th>
                  ))}
                  <th className="py-3 px-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleSort('average')}
                      className="inline-flex items-center justify-end gap-1 hover:text-slate-900 cursor-pointer"
                    >
                      <span>Promedio</span>
                      {renderSortIcon('average')}
                    </button>
                  </th>
                  <th className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                    Resultado (pasa con {PASSING_THRESHOLD})
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 text-sm">
                {filteredAndSorted.map((student) => {
                  const isSelected = student.id === selectedStudentId;
                  return (
                    <tr
                      key={student.id}
                      className={`transition-colors duration-100 ${
                        isSelected ? 'bg-blue-50/65' : 'hover:bg-white/55'
                      }`}
                    >
                      <td className="py-2.5 pl-5 pr-2 font-mono-tabular text-xs font-semibold whitespace-nowrap">
                        {student.isTopN ? (
                          <span
                            className={`inline-flex h-6 min-w-6 px-1.5 items-center justify-center rounded-lg text-[11px] font-bold ${getTopRankBadgeClass(
                              student.rank
                            )}`}
                          >
                            #{student.rank}
                          </span>
                        ) : (
                          <span className="text-slate-700 font-semibold">
                            #{student.rank}
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onSelectStudent(student.id)}
                          className="text-left font-medium text-slate-950 hover:text-blue-700 transition-colors cursor-pointer"
                        >
                          {student.nombre || '—'}
                        </button>
                      </td>
                      <td className="py-2.5 px-3 text-slate-800 whitespace-nowrap">
                        {student.apellido || '—'}
                      </td>

                      {activeModules.map((mod) => {
                        const grade = student.grades[mod.key] ?? 0;
                        const isLow = grade < PASSING_THRESHOLD;
                        const is100 = grade === 100;
                        const isEditing =
                          editingCell?.studentId === student.id &&
                          editingCell?.moduleKey === mod.key;

                        const cellColorClasses = isLow
                          ? 'bg-rose-100/95 text-rose-800 font-bold hover:bg-rose-200/85'
                          : is100
                          ? 'bg-emerald-100/85 text-emerald-800 font-bold hover:bg-emerald-200/75'
                          : 'text-slate-950 font-semibold hover:bg-white/85';

                        return (
                          <td key={mod.key} className="py-2 px-2.5 text-right whitespace-nowrap">
                            {isEditing ? (
                              <input
                                type="number"
                                min={0}
                                max={100}
                                autoFocus
                                value={draftValue}
                                onFocus={(e) => e.currentTarget.select()}
                                onChange={(e) => setDraftValue(e.target.value)}
                                onBlur={commitEdit}
                                onKeyDown={handleKeyDown}
                                aria-label={`Editar ${mod.label} de ${student.fullName}`}
                                className="w-16 rounded-lg border border-blue-500 bg-white px-2 py-1 text-right font-mono-tabular text-xs font-semibold text-slate-950 shadow-sm focus:outline-none"
                              />
                            ) : (
                              <button
                                type="button"
                                onClick={() => startEdit(student.id, mod.key, grade)}
                                title={
                                  isDemoMode
                                    ? 'Descarga la App para editar calificaciones'
                                    : `Editar ${mod.label} (${grade} pts)`
                                }
                                className={`group/cell inline-flex items-center justify-end gap-1 rounded-lg px-2 py-1 font-mono-tabular text-xs transition-colors cursor-pointer ${cellColorClasses}`}
                              >
                                {!isDemoMode && (
                                  <Pencil
                                    className="h-2.5 w-2.5 opacity-0 group-hover/cell:opacity-60 transition-opacity"
                                    aria-hidden="true"
                                  />
                                )}
                                <span>{grade}</span>
                              </button>
                            )}
                          </td>
                        );
                      })}

                      <td className="py-2.5 px-3 text-right font-mono-tabular text-sm font-bold text-slate-950 whitespace-nowrap">
                        {student.average.toFixed(2)}
                      </td>

                      <td className="py-2.5 pl-3 pr-5 text-right whitespace-nowrap">
                        {student.isFullyApproved ? (
                          <span className="text-xs font-semibold text-emerald-800">
                            {student.isTopN ? `Pasó · Top ${topCount}` : 'Aprobó todo'}
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-rose-800">
                            Necesita apoyo ({student.failedModules.length}{' '}
                            {student.failedModules.length === 1 ? 'nota' : 'notas'} &lt;{' '}
                            {PASSING_THRESHOLD})
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
