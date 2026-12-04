import { useState } from 'react';
import { BarChart3, LineChart } from 'lucide-react';
import {
  DEFAULT_MODULES,
  EnrichedStudent,
  ModuleDefinition,
  ModuleKey,
  ModuleSummary,
  PASSING_THRESHOLD,
} from '../data/students';

interface AnalyticsChartsProps {
  moduleSummaries: ModuleSummary[];
  students: EnrichedStudent[];
  modules?: ModuleDefinition[];
  topCount: number;
  selectedStudentId: string;
  onSelectStudent: (id: string) => void;
}

type ModuleMetricMode = 'average' | 'passRate';

export function AnalyticsCharts({
  moduleSummaries,
  students,
  modules = DEFAULT_MODULES,
  topCount,
  selectedStudentId,
  onSelectStudent,
}: AnalyticsChartsProps) {
  const [metricMode, setMetricMode] = useState<ModuleMetricMode>('average');
  const [hoveredModule, setHoveredModule] = useState<ModuleKey | null>(null);
  const [hoveredCompareIdx, setHoveredCompareIdx] = useState<number | null>(null);

  const selectedStudent =
    students.find((s) => s.id === selectedStudentId) ??
    [...students].sort((a, b) => a.rank - b.rank)[0];

  const sortedStudentsForSelect = [...students].sort((a, b) => a.rank - b.rank);

  // Bar chart dimensions
  const barWidth = 540;
  const barHeight = 250;
  const barPad = { top: 22, right: 20, bottom: 34, left: 42 };
  const barInnerW = barWidth - barPad.left - barPad.right;
  const barInnerH = barHeight - barPad.top - barPad.bottom;
  const barMinY = metricMode === 'average' ? 60 : 50;
  const barMaxY = 100;
  const barTicks = metricMode === 'average' ? [60, 70, 80, 90, 100] : [50, 75, 80, 90, 100];

  const yPosBar = (val: number) => {
    const clamped = Math.max(barMinY, Math.min(barMaxY, val));
    const ratio = (clamped - barMinY) / (barMaxY - barMinY);
    return barPad.top + barInnerH * (1 - ratio);
  };

  // Line chart dimensions
  const lineWidth = 540;
  const lineHeight = 250;
  const linePad = { top: 22, right: 22, bottom: 34, left: 42 };
  const lineInnerW = lineWidth - linePad.left - linePad.right;
  const lineInnerH = lineHeight - linePad.top - linePad.bottom;

  const activeModules = modules.length > 0 ? modules : DEFAULT_MODULES;
  const studentGrades = activeModules.map((m) => selectedStudent?.grades[m.key] ?? 0);
  const minStudentGrade = studentGrades.length > 0 ? Math.min(...studentGrades) : 0;
  const lineMinY = minStudentGrade < 60 ? 0 : 60;
  const lineMaxY = 100;
  const lineTicks = lineMinY === 0 ? [0, 25, 50, 80, 100] : [60, 70, 80, 90, 100];

  const xPosLine = (idx: number) =>
    activeModules.length <= 1
      ? linePad.left + lineInnerW / 2
      : linePad.left + (idx / (activeModules.length - 1)) * lineInnerW;

  const yPosLine = (val: number) => {
    const clamped = Math.max(lineMinY, Math.min(lineMaxY, val));
    const ratio = (clamped - lineMinY) / (lineMaxY - lineMinY);
    return linePad.top + lineInnerH * (1 - ratio);
  };

  const buildPolyline = (values: number[]) =>
    values.map((v, i) => `${xPosLine(i).toFixed(1)},${yPosLine(v).toFixed(1)}`).join(' ');

  const topNSeries = moduleSummaries.map((m) => m.topNAverage);
  const cohortSeries = moduleSummaries.map((m) => m.average);
  const studentSeries = activeModules.map((m) => selectedStudent?.grades[m.key] ?? 0);

  const activeBarMod = hoveredModule
    ? moduleSummaries.find((m) => m.key === hoveredModule)
    : null;

  return (
    <section
      id="comparativa"
      data-tour-target="module-charts"
      className="scroll-mt-20 space-y-4"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-950">
            Comparación por Cada Módulo
          </h2>
          <p className="text-sm text-slate-700">
            Revisa en qué módulos le fue mejor al grupo. Se aprueba con {PASSING_THRESHOLD} puntos.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Gráfico 1: Promedio y Aprobados por Módulo */}
        <div className="glass-panel rounded-3xl p-5 sm:p-6 xl:col-span-6 flex flex-col justify-between min-w-0 overflow-hidden">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between min-w-0">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div className="neu-inset flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-blue-700">
                <BarChart3 className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-base font-semibold text-slate-950 truncate">
                  {activeModules.length === 1
                    ? `Notas de ${activeModules[0].label}`
                    : `Notas por Módulo (${activeModules[0].shortLabel} al ${activeModules[activeModules.length - 1].shortLabel})`}
                </h3>
                <p className="text-xs text-slate-700 truncate">
                  {activeBarMod
                    ? `${activeBarMod.label}: Prom. ${activeBarMod.average.toFixed(2)} · Pasaron ${activeBarMod.passRate.toFixed(1)}% · Más baja ${activeBarMod.min}`
                    : 'Pasa el ratón por encima de una barra para ver el resumen'}
                </p>
              </div>
            </div>

            <div
              role="group"
              aria-label="Qué ver en el gráfico de módulos"
              className="neu-inset inline-flex items-center rounded-xl p-1 self-start sm:self-auto shrink-0"
            >
              <button
                type="button"
                onClick={() => setMetricMode('average')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all duration-150 ${
                  metricMode === 'average'
                    ? 'bg-white text-slate-950 shadow-sm font-semibold'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                Promedio
              </button>
              <button
                type="button"
                onClick={() => setMetricMode('passRate')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all duration-150 ${
                  metricMode === 'passRate'
                    ? 'bg-white text-slate-950 shadow-sm font-semibold'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                % que pasaron
              </button>
            </div>
          </div>

          <div className="mt-4 w-full">
            <svg
              viewBox={`0 0 ${barWidth} ${barHeight}`}
              className="w-full h-auto overflow-visible"
              role="img"
              aria-label="Gráfico de barras de notas por módulo"
            >
              <defs>
                <linearGradient id="barBlue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#1d4ed8" />
                </linearGradient>
                <linearGradient id="barEmerald" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#047857" />
                </linearGradient>
                <linearGradient id="barAlert" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f43f5e" />
                  <stop offset="100%" stopColor="#be123c" />
                </linearGradient>
              </defs>

              {barTicks.map((tick) => {
                const y = yPosBar(tick);
                const isThreshold = metricMode === 'average' && tick === PASSING_THRESHOLD;
                return (
                  <g key={tick}>
                    <line
                      x1={barPad.left}
                      y1={y}
                      x2={barWidth - barPad.right}
                      y2={y}
                      stroke={isThreshold ? '#e11d48' : 'rgba(148, 163, 184, 0.28)'}
                      strokeWidth={isThreshold ? 1.25 : 1}
                      strokeDasharray={isThreshold ? '4 4' : undefined}
                    />
                    <text
                      x={barPad.left - 8}
                      y={y + 4}
                      textAnchor="end"
                      className={`text-[11px] font-mono-tabular ${
                        isThreshold ? 'fill-rose-700 font-bold' : 'fill-slate-700 font-medium'
                      }`}
                    >
                      {metricMode === 'passRate' ? `${tick}%` : tick}
                    </text>
                  </g>
                );
              })}

              {moduleSummaries.map((mod, idx) => {
                const slotW = barInnerW / moduleSummaries.length;
                const bw = Math.min(44, slotW * 0.56);
                const bx = barPad.left + idx * slotW + (slotW - bw) / 2;
                const val = metricMode === 'average' ? mod.average : mod.passRate;
                const by = yPosBar(val);
                const bh = Math.max(4, barPad.top + barInnerH - by);
                const isHovered = hoveredModule === mod.key;
                const hasFailures = mod.failedCount > 0;

                const fillUrl =
                  metricMode === 'passRate'
                    ? hasFailures
                      ? 'url(#barAlert)'
                      : 'url(#barEmerald)'
                    : hasFailures
                    ? 'url(#barAlert)'
                    : 'url(#barBlue)';

                return (
                  <g
                    key={mod.key}
                    onMouseEnter={() => setHoveredModule(mod.key)}
                    onMouseLeave={() => setHoveredModule(null)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={bx}
                      y={barPad.top}
                      width={bw}
                      height={barInnerH}
                      rx={10}
                      fill="rgba(226, 232, 240, 0.45)"
                    />
                    <rect
                      x={bx}
                      y={by}
                      width={bw}
                      height={bh}
                      rx={10}
                      fill={fillUrl}
                      opacity={hoveredModule && !isHovered ? 0.55 : 1}
                      style={{ transition: 'opacity 150ms ease' }}
                    />
                    <text
                      x={bx + bw / 2}
                      y={by - 6}
                      textAnchor="middle"
                      className="fill-slate-950 text-[11px] font-bold font-mono-tabular"
                    >
                      {metricMode === 'average' ? val.toFixed(1) : `${val.toFixed(0)}%`}
                    </text>
                    <text
                      x={bx + bw / 2}
                      y={barHeight - 10}
                      textAnchor="middle"
                      className="fill-slate-700 text-[11px] font-semibold"
                    >
                      {mod.shortLabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-200/70 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 text-center">
            {moduleSummaries.map((mod) => (
              <div key={mod.key} className="py-1 min-w-0">
                <span className="block text-[11px] font-semibold text-slate-700 truncate">
                  {mod.shortLabel}
                </span>
                <span className="font-mono-tabular text-xs font-bold text-slate-950">
                  {mod.average.toFixed(1)}
                </span>
                <span
                  className={`block text-[11px] font-mono-tabular font-semibold ${
                    mod.failedCount > 0 ? 'text-rose-800' : 'text-emerald-800'
                  }`}
                >
                  {mod.failedCount > 0 ? `${mod.failedCount} < 80` : 'Todos pasaron'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Gráfico 2: Comparar un estudiante con el grupo */}
        <div className="glass-panel rounded-3xl p-5 sm:p-6 xl:col-span-6 flex flex-col justify-between min-w-0 overflow-hidden">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between min-w-0">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div className="neu-inset flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-emerald-700">
                <LineChart className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-base font-semibold text-slate-950 truncate">
                  Comparar Alumno con el Grupo
                </h3>
                <p className="text-xs text-slate-700 truncate">
                  {hoveredCompareIdx !== null && activeModules[hoveredCompareIdx]
                    ? `${activeModules[hoveredCompareIdx].label}: Top ${topCount} ${topNSeries[hoveredCompareIdx]?.toFixed(1) ?? '0.0'} · Grupo ${cohortSeries[hoveredCompareIdx]?.toFixed(1) ?? '0.0'} · ${selectedStudent?.fullName.split(' ')[0]} ${studentSeries[hoveredCompareIdx] ?? 0}`
                    : `Viendo las notas de #${selectedStudent?.rank} ${selectedStudent?.fullName}`}
                </p>
              </div>
            </div>

            <label className="sr-only" htmlFor="student-compare-select">
              Elegir un estudiante para comparar
            </label>
            <select
              id="student-compare-select"
              value={selectedStudent?.id ?? ''}
              onChange={(e) => onSelectStudent(e.target.value)}
              className="neu-control rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-900 max-w-[230px] truncate cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              {sortedStudentsForSelect.map((s) => (
                <option key={s.id} value={s.id}>
                  #{s.rank} {s.fullName} ({s.average.toFixed(1)})
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4 w-full">
            <svg
              viewBox={`0 0 ${lineWidth} ${lineHeight}`}
              className="w-full h-auto overflow-visible"
              role="img"
              aria-label={`Gráfico lineal comparando Top ${topCount}, promedio del grupo y estudiante elegido`}
            >
              {lineTicks.map((tick) => {
                const y = yPosLine(tick);
                const isThreshold = tick === PASSING_THRESHOLD;
                return (
                  <g key={tick}>
                    <line
                      x1={linePad.left}
                      y1={y}
                      x2={lineWidth - linePad.right}
                      y2={y}
                      stroke={isThreshold ? '#e11d48' : 'rgba(148, 163, 184, 0.28)'}
                      strokeWidth={isThreshold ? 1.25 : 1}
                      strokeDasharray={isThreshold ? '4 4' : undefined}
                    />
                    <text
                      x={linePad.left - 8}
                      y={y + 4}
                      textAnchor="end"
                      className={`text-[11px] font-mono-tabular ${
                        isThreshold ? 'fill-rose-700 font-bold' : 'fill-slate-700 font-medium'
                      }`}
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              <polyline
                fill="none"
                stroke="#475569"
                strokeWidth="2"
                strokeDasharray="5 4"
                points={buildPolyline(cohortSeries)}
              />

              <polyline
                fill="none"
                stroke="#2563eb"
                strokeWidth="2.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={buildPolyline(topNSeries)}
              />

              <polyline
                fill="none"
                stroke="#059669"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={buildPolyline(studentSeries)}
              />

              {activeModules.map((mod, idx) => {
                const x = xPosLine(idx);
                const isHover = hoveredCompareIdx === idx;
                const studentVal = studentSeries[idx] ?? 0;
                const isStudentLow = studentVal < PASSING_THRESHOLD;
                return (
                  <g
                    key={mod.key}
                    onMouseEnter={() => setHoveredCompareIdx(idx)}
                    onMouseLeave={() => setHoveredCompareIdx(null)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={x - 28}
                      y={linePad.top}
                      width={56}
                      height={lineInnerH}
                      fill="transparent"
                    />
                    {isHover && (
                      <line
                        x1={x}
                        y1={linePad.top}
                        x2={x}
                        y2={linePad.top + lineInnerH}
                        stroke="rgba(37, 99, 235, 0.25)"
                        strokeWidth={1.5}
                      />
                    )}
                    <circle
                      cx={x}
                      cy={yPosLine(cohortSeries[idx])}
                      r={isHover ? 4.5 : 3}
                      fill="#475569"
                      stroke="#ffffff"
                      strokeWidth={1.5}
                    />
                    <circle
                      cx={x}
                      cy={yPosLine(topNSeries[idx])}
                      r={isHover ? 5.5 : 4}
                      fill="#2563eb"
                      stroke="#ffffff"
                      strokeWidth={1.5}
                    />
                    <circle
                      cx={x}
                      cy={yPosLine(studentVal)}
                      r={isHover ? 5.5 : 4}
                      fill={isStudentLow ? '#e11d48' : '#059669'}
                      stroke="#ffffff"
                      strokeWidth={1.5}
                    />
                    <text
                      x={x}
                      y={lineHeight - 10}
                      textAnchor="middle"
                      className="fill-slate-700 text-[11px] font-semibold"
                    >
                      {mod.shortLabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-700">
            <div className="flex flex-wrap items-center gap-5">
              <span className="inline-flex items-center gap-2 font-medium">
                <span className="h-0.5 w-4 bg-blue-600 rounded-full" aria-hidden="true" />
                <span>Promedio Top {topCount}</span>
              </span>
              <span className="inline-flex items-center gap-2 font-medium">
                <span className="h-0.5 w-4 bg-emerald-600 rounded-full" aria-hidden="true" />
                <span className="truncate max-w-[160px]">{selectedStudent?.fullName}</span>
              </span>
              <span className="inline-flex items-center gap-2 font-medium">
                <span
                  className="h-0.5 w-4 border-t-2 border-dashed border-slate-600"
                  aria-hidden="true"
                />
                <span>Promedio del grupo</span>
              </span>
            </div>
            <span className="text-[11px] text-rose-800 font-semibold">
              Línea roja = mínimo {PASSING_THRESHOLD} para pasar
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
