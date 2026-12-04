import {
  Award,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  FileSpreadsheet,
} from 'lucide-react';
import {
  DEFAULT_MODULES,
  EnrichedStudent,
  ModuleDefinition,
  ModuleSummary,
  PASSING_THRESHOLD,
  getTopRankBadgeClass,
} from '../data/students';
import { GradeDonutChart } from './GradeDonutChart';
import { AnalyticsCharts } from './AnalyticsCharts';
import { KpiModalPayload } from './KpiDetailModal';
import { TourTargetId } from './GuidedTour';

interface KpiSectionProps {
  topN: EnrichedStudent[];
  topCount: number;
  allStudents: EnrichedStudent[];
  modules?: ModuleDefinition[];
  topNAverage: number;
  cohortAverage: number;
  totalStudents: number;
  fullyApprovedCount: number;
  alertStudentsCount: number;
  passRate: number;
  moduleSummaries: ModuleSummary[];
  bestModule: ModuleSummary;
  lowestModule: ModuleSummary;
  selectedStudentId: string;
  activeTourTarget?: TourTargetId | null;
  onChangeTopCount: (count: number) => void;
  onSelectStudent: (id: string) => void;
  onOpenKpiModal: (payload: KpiModalPayload) => void;
  onNavigateExcel: () => void;
}

export function KpiSection({
  topN,
  topCount,
  allStudents,
  modules = DEFAULT_MODULES,
  topNAverage,
  cohortAverage,
  totalStudents,
  fullyApprovedCount,
  alertStudentsCount,
  passRate,
  moduleSummaries,
  bestModule,
  lowestModule,
  selectedStudentId,
  activeTourTarget = null,
  onChangeTopCount,
  onSelectStudent,
  onOpenKpiModal,
  onNavigateExcel,
}: KpiSectionProps) {
  const activeModules = modules.length > 0 ? modules : DEFAULT_MODULES;
  const maxPointsTotal = activeModules.length * 100;
  const topNDelta = topNAverage - cohortAverage;

  if (totalStudents === 0) {
    return (
      <section className="glass-panel rounded-3xl p-10 text-center space-y-4">
        <FileSpreadsheet className="h-10 w-10 text-blue-600 mx-auto" aria-hidden="true" />
        <h1 className="font-display text-2xl font-bold text-slate-950">
          Todavía no hay estudiantes anotados
        </h1>
        <p className="text-sm text-slate-700 max-w-md mx-auto">
          Entra a «Escribir o Pegar Notas» para copiar la lista desde Excel o agregar a tus estudiantes y ver todos los resultados aquí.
        </p>
        <button
          type="button"
          onClick={onNavigateExcel}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
        >
          <span>Ir a Escribir o Pegar Notas</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </section>
    );
  }

  const orderedByRank = [...allStudents].sort((a, b) => a.rank - b.rank);
  const approvedStudents = orderedByRank.filter((s) => s.isFullyApproved);
  const alertStudents = [...allStudents]
    .filter((s) => !s.isFullyApproved)
    .sort((a, b) => a.average - b.average);
  const sortedByBestModule = [...allStudents].sort(
    (a, b) => b.grades[bestModule.key] - a.grades[bestModule.key]
  );

  const presetCounts = [3, 5, 10].filter((n) => n <= totalStudents);

  return (
    <section className="space-y-6">
      {/* 4 Tarjetas de Resumen del Grupo */}
      <div
        data-tour-target="kpi-cards"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <button
          type="button"
          onClick={() =>
            onOpenKpiModal({
              type: 'cohort',
              title: 'Promedio General del Grupo',
              subtitle: `Notas y promedios de los ${totalStudents} ${totalStudents === 1 ? 'estudiante' : 'estudiantes'} en los ${activeModules.length} ${activeModules.length === 1 ? 'módulo' : 'módulos'}`,
              highlightValue: `${cohortAverage.toFixed(2)} pts`,
              highlightLabel: 'Promedio del grupo',
              students: orderedByRank,
              targetFilter: 'all',
              targetSortField: 'average',
              targetSortDir: 'desc',
            })
          }
          className="glass-panel group rounded-2xl p-4 sm:p-5 text-left transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 min-w-0 overflow-hidden"
        >
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700">
            <span className="truncate">Promedio del Grupo</span>
            <TrendingUp className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
          </div>
          <div className="mt-2 flex items-baseline gap-2 flex-wrap">
            <span className="font-mono-tabular text-3xl font-bold tracking-tight text-slate-950">
              {cohortAverage.toFixed(2)}
            </span>
            <span className="text-xs font-medium text-slate-600">puntos</span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 text-xs flex-wrap">
            <span className="text-slate-600 font-medium">
              {totalStudents} {totalStudents === 1 ? 'estudiante' : 'estudiantes'}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-blue-700 group-hover:translate-x-0.5 transition-transform whitespace-nowrap">
              <span>Ver lista</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            onOpenKpiModal({
              type: 'approved',
              title: 'Estudiantes que Aprobaron Todo',
              subtitle: `Alumnos que obtuvieron ${PASSING_THRESHOLD} puntos o más en todos los módulos`,
              highlightValue: `${fullyApprovedCount} de ${totalStudents} (${passRate.toFixed(1)}%)`,
              highlightLabel: 'Aprobaron todo',
              students: approvedStudents,
              targetFilter: 'approved',
              targetSortField: 'rank',
              targetSortDir: 'asc',
            })
          }
          className="glass-panel group rounded-2xl p-4 sm:p-5 text-left transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 min-w-0 overflow-hidden"
        >
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700">
            <span className="truncate">Aprobaron Todo</span>
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          </div>
          <div className="mt-2 flex items-baseline gap-2 flex-wrap">
            <span className="font-mono-tabular text-3xl font-bold tracking-tight text-slate-950">
              {passRate.toFixed(1)}%
            </span>
            <span className="text-xs font-bold text-emerald-700 font-mono-tabular">
              {fullyApprovedCount} de {totalStudents}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 text-xs flex-wrap">
            <span className="text-slate-600 font-medium">Todas las notas ≥ {PASSING_THRESHOLD}</span>
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 group-hover:translate-x-0.5 transition-transform whitespace-nowrap">
              <span>Ver quiénes son</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            onOpenKpiModal({
              type: 'bestModule',
              title: `Módulo con Mejores Notas · ${bestModule.label}`,
              subtitle: `Ordenado de mayor a menor en ${bestModule.label} · Nota más baja: ${bestModule.min} · Nota más alta: ${bestModule.max}`,
              highlightValue: `${bestModule.average.toFixed(2)} pts`,
              highlightLabel: `Promedio ${bestModule.shortLabel}`,
              students: sortedByBestModule,
              focusModule: bestModule.key,
              targetFilter: 'all',
              targetSortField: bestModule.key,
              targetSortDir: 'desc',
            })
          }
          className="glass-panel group rounded-2xl p-4 sm:p-5 text-left transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 min-w-0 overflow-hidden"
        >
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700">
            <span className="truncate">Mejor Módulo</span>
            <Award className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          </div>
          <div className="mt-2 flex items-baseline gap-2 flex-wrap">
            <span className="font-mono-tabular text-3xl font-bold tracking-tight text-slate-950">
              {bestModule.average.toFixed(2)}
            </span>
            <span className="text-xs font-bold text-slate-800">
              {bestModule.label}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 text-xs flex-wrap">
            <span className="text-emerald-700 font-semibold font-mono-tabular">
              {bestModule.perfectCount} sacaron 100
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-blue-700 group-hover:translate-x-0.5 transition-transform whitespace-nowrap">
              <span>Ver notas</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            onOpenKpiModal({
              type: 'alert',
              title: 'Estudiantes que Necesitan Apoyo',
              subtitle: `Alumnos que tienen al menos una nota menor a ${PASSING_THRESHOLD} puntos`,
              highlightValue: `${alertStudentsCount} ${alertStudentsCount === 1 ? 'alumno' : 'alumnos'}`,
              highlightLabel: `Módulo más bajo: ${lowestModule.shortLabel}`,
              students: alertStudents,
              targetFilter: 'alert',
              targetSortField: 'average',
              targetSortDir: 'asc',
            })
          }
          className="glass-panel group rounded-2xl p-4 sm:p-5 text-left transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 min-w-0 overflow-hidden"
        >
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700">
            <span className="truncate">Necesitan Apoyo</span>
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
          </div>
          <div className="mt-2 flex items-baseline gap-2 flex-wrap">
            <span className="font-mono-tabular text-3xl font-bold tracking-tight text-rose-700">
              {alertStudentsCount}
            </span>
            <span className="text-xs font-bold text-rose-700">
              {alertStudentsCount === 1 ? 'alumno < 80' : 'alumnos < 80'}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 text-xs flex-wrap">
            <span className="text-slate-600 font-medium font-mono-tabular">
              Más bajo: {lowestModule.shortLabel} ({lowestModule.average.toFixed(1)})
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-rose-700 group-hover:translate-x-0.5 transition-transform whitespace-nowrap">
              <span>Revisar lista</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </span>
          </div>
        </button>
      </div>

      {/* Bloque Central: Mejores Promedios (Top configurable con números a color) + Dona */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-stretch">
        <div
          data-tour-target="top-honor"
          className="glass-panel rounded-3xl p-5 sm:p-6 xl:col-span-7 flex flex-col justify-between min-w-0 overflow-hidden"
        >
          <div>
            <div className="flex flex-col gap-4 pb-4 border-b border-slate-200/80">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold text-blue-700">
                    Cuadro de Honor · {activeModules.length === 1 ? activeModules[0].label : `Los ${activeModules.length} Módulos`}
                  </p>
                  <h2 className="font-display text-xl font-bold text-slate-950">
                    Top {topCount} Mejores Promedios del Curso
                  </h2>
                </div>

                {/* Selector para elegir cuántos estudiantes mostrar en el Top */}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-semibold text-slate-700">
                    Mostrar:
                  </span>
                  <div
                    role="group"
                    aria-label="Elegir cuántos estudiantes mostrar en el Top"
                    className="neu-inset inline-flex items-center rounded-xl p-1 gap-0.5"
                  >
                    {presetCounts.map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => onChangeTopCount(n)}
                        className={`rounded-lg px-2.5 py-1 font-mono-tabular text-xs font-semibold cursor-pointer transition-all ${
                          topCount === n
                            ? 'bg-white text-blue-700 shadow-sm'
                            : 'text-slate-700 hover:text-slate-950'
                        }`}
                      >
                        Top {n}
                      </button>
                    ))}
                  </div>

                  <label className="sr-only" htmlFor="custom-top-count">
                    Escribir cuántos estudiantes ver en el Top
                  </label>
                  <input
                    id="custom-top-count"
                    type="number"
                    min={1}
                    max={totalStudents}
                    value={topCount}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (!Number.isNaN(val) && e.target.value !== '') {
                        onChangeTopCount(Math.max(1, Math.min(totalStudents, Math.round(val))));
                      }
                    }}
                    title={`Escribe un número del 1 al ${totalStudents}`}
                    className="neu-inset w-14 rounded-xl px-2 py-1.5 text-center font-mono-tabular text-xs font-bold text-slate-950 focus:outline-2 focus:outline-blue-600"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenKpiModal({
                    type: 'topN',
                    title: `Top ${topCount} Mejores Promedios`,
                    subtitle: `Los ${topCount} estudiantes con mejor promedio general (+${topNDelta.toFixed(2)} pts por encima del grupo)`,
                    highlightValue: `${topNAverage.toFixed(2)} pts`,
                    highlightLabel: `Promedio Top ${topCount}`,
                    students: topN,
                    targetFilter: 'top5',
                    targetSortField: 'rank',
                    targetSortDir: 'asc',
                  })
                }
                className="neu-raised group rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                <div className="flex flex-wrap items-center gap-4 sm:gap-5">
                  <div className="text-left">
                    <span className="block text-[11px] font-semibold text-slate-600">
                      Promedio del Top {topCount}
                    </span>
                    <span className="font-mono-tabular text-2xl font-bold text-slate-950">
                      {topNAverage.toFixed(2)}
                    </span>
                  </div>
                  <div className="hidden sm:block h-8 w-px bg-slate-300/70" aria-hidden="true" />
                  <div className="text-left">
                    <span className="block text-[11px] font-semibold text-slate-600">
                      Por encima del grupo
                    </span>
                    <span className="font-mono-tabular text-sm font-bold text-emerald-700">
                      +{topNDelta.toFixed(2)} pts
                    </span>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 whitespace-nowrap">
                  <span>Ver detalle</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform"
                    aria-hidden="true"
                  />
                </span>
              </button>
            </div>

            <div className="mt-3 divide-y divide-slate-200/70 max-h-[380px] overflow-y-auto pr-1">
              {topN.map((student) => (
                <button
                  key={student.id}
                  type="button"
                  onClick={() => {
                    onSelectStudent(student.id);
                    onOpenKpiModal({
                      type: 'topN',
                      title: `Top ${topCount} · #${student.rank} ${student.fullName}`,
                      subtitle: `Promedio general de ${student.average.toFixed(2)} puntos · Total: ${student.sum} de ${maxPointsTotal} puntos`,
                      highlightValue: `${student.average.toFixed(2)} pts`,
                      highlightLabel: `Lugar #${student.rank}`,
                      students: topN,
                      targetFilter: 'top5',
                      targetSortField: 'rank',
                      targetSortDir: 'asc',
                    });
                  }}
                  className="group w-full text-left py-2.5 px-2.5 rounded-2xl transition-colors duration-150 hover:bg-white/75 cursor-pointer flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between focus-visible:outline-2 focus-visible:outline-blue-600"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono-tabular text-xs font-bold transition-transform duration-150 group-hover:scale-105 ${getTopRankBadgeClass(
                        student.rank
                      )}`}
                    >
                      #{student.rank}
                    </div>
                    <div className="min-w-0">
                      <span className="block font-display text-sm font-semibold text-slate-950 truncate group-hover:text-blue-700 transition-colors">
                        {student.fullName}
                      </span>
                      <span className="block text-[11px] font-medium text-slate-600 font-mono-tabular">
                        Total: {student.sum}/{maxPointsTotal} · Más baja: {student.minGrade} · Más alta: {student.maxGrade}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 sm:gap-3 sm:justify-end min-w-0">
                    <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
                      {activeModules.map((mod) => {
                        const val = student.grades[mod.key] ?? 0;
                        const is100 = val === 100;
                        const isLow = val < PASSING_THRESHOLD;
                        return (
                          <div key={mod.key} className="w-7 sm:w-8 text-center">
                            <span className="block text-[11px] font-medium text-slate-600 truncate">
                              {mod.shortLabel}
                            </span>
                            <span
                              className={`font-mono-tabular text-xs font-bold ${
                                isLow
                                  ? 'text-rose-700'
                                  : is100
                                  ? 'text-emerald-700'
                                  : 'text-slate-950'
                              }`}
                            >
                              {val}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="pl-2.5 sm:pl-3 border-l border-slate-300/70 text-right shrink-0">
                      <span className="block text-[11px] font-medium text-slate-600">Prom.</span>
                      <span className="font-mono-tabular text-base sm:text-lg font-bold text-slate-950">
                        {student.average.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 font-medium">
            <span>Verde = 100 · Negro = 80 a 99 · Rojo = menor de 80</span>
            <button
              type="button"
              onClick={() =>
                onOpenKpiModal({
                  type: 'topN',
                  title: `Top ${topCount} Mejores Promedios`,
                  subtitle: `Los ${topCount} estudiantes con mejor promedio general en los ${activeModules.length} ${activeModules.length === 1 ? 'módulo' : 'módulos'}`,
                  highlightValue: `${topNAverage.toFixed(2)} pts`,
                  highlightLabel: `Promedio Top ${topCount}`,
                  students: topN,
                  targetFilter: 'top5',
                  targetSortField: 'rank',
                  targetSortDir: 'asc',
                })
              }
              className="font-semibold text-blue-700 hover:underline cursor-pointer whitespace-nowrap"
            >
              Ver detalle Top {topCount} →
            </button>
          </div>
        </div>

        {/* Gráfico de Dona general */}
        <div
          data-tour-target="grade-donut"
          className="glass-panel rounded-3xl p-5 sm:p-6 xl:col-span-5 min-w-0 overflow-hidden"
        >
          <GradeDonutChart
            students={allStudents}
            modules={activeModules}
            title="¿Cómo están todas las notas?"
            subtitle="Negro: 80 a 99 · Verde: 100 · Rojo: menor de 80"
          />
        </div>
      </div>

      {/* Gráficas Comparativas por Módulo */}
      <AnalyticsCharts
        moduleSummaries={moduleSummaries}
        students={allStudents}
        modules={activeModules}
        topCount={topCount}
        selectedStudentId={selectedStudentId}
        onSelectStudent={onSelectStudent}
      />
    </section>
  );
}
