import { useMemo, useState } from 'react';
import {
  DEFAULT_MODULES,
  EnrichedStudent,
  ModuleDefinition,
  PASSING_THRESHOLD,
} from '../data/students';

interface GradeDonutChartProps {
  students: EnrichedStudent[];
  modules?: ModuleDefinition[];
  title?: string;
  subtitle?: string;
  compact?: boolean;
}

interface Segment {
  id: 'perfect' | 'above80' | 'below80';
  label: string;
  rangeLabel: string;
  count: number;
  percentage: number;
  color: string;
  textClass: string;
  swatchClass: string;
}

export function GradeDonutChart({
  students,
  modules = DEFAULT_MODULES,
  title = 'Resumen de todas las notas',
  subtitle,
  compact = false,
}: GradeDonutChartProps) {
  const [hoveredId, setHoveredId] = useState<Segment['id'] | null>(null);

  const stats = useMemo(() => {
    let perfect = 0;
    let above80 = 0;
    let below80 = 0;

    students.forEach((student) => {
      modules.forEach((mod) => {
        const grade = student.grades[mod.key] ?? 0;
        if (grade === 100) {
          perfect += 1;
        } else if (grade >= PASSING_THRESHOLD) {
          above80 += 1;
        } else {
          below80 += 1;
        }
      });
    });

    const total = perfect + above80 + below80;
    const safeTotal = Math.max(1, total);

    const segments: Segment[] = [
      {
        id: 'above80',
        label: 'Aprobadas (80 a 99)',
        rangeLabel: 'De 80 a 99 puntos',
        count: above80,
        percentage: (above80 / safeTotal) * 100,
        color: '#0f172a',
        textClass: 'text-slate-950',
        swatchClass: 'bg-slate-950',
      },
      {
        id: 'perfect',
        label: 'Excelentes (100)',
        rangeLabel: 'Nota perfecta de 100',
        count: perfect,
        percentage: (perfect / safeTotal) * 100,
        color: '#16a34a',
        textClass: 'text-emerald-700',
        swatchClass: 'bg-emerald-600',
      },
      {
        id: 'below80',
        label: 'Necesitan mejorar (< 80)',
        rangeLabel: 'Menos de 80 puntos',
        count: below80,
        percentage: (below80 / safeTotal) * 100,
        color: '#dc2626',
        textClass: 'text-rose-700',
        swatchClass: 'bg-rose-600',
      },
    ];

    return { total, segments };
  }, [students]);

  const size = compact ? 156 : 180;
  const strokeWidth = compact ? 22 : 26;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  let cumulativeOffset = 0;
  const arcs = stats.segments.map((seg) => {
    const length = stats.total > 0 ? (seg.count / stats.total) * circumference : 0;
    const arc = {
      ...seg,
      dashArray: `${length} ${circumference}`,
      dashOffset: -cumulativeOffset,
    };
    cumulativeOffset += length;
    return arc;
  });

  const hoveredSeg = hoveredId
    ? stats.segments.find((s) => s.id === hoveredId)
    : null;

  return (
    <div className="@container flex flex-col justify-between h-full min-w-0">
      <div className="min-w-0">
        <h3 className="font-display text-base font-semibold text-slate-950">
          {title}
        </h3>
        <p className="mt-0.5 text-xs font-medium text-slate-600">
          {subtitle ??
            `${students.length} estudiantes · ${stats.total} calificaciones en total`}
        </p>
      </div>

      <div className="mt-4 flex flex-col items-center gap-4 @[470px]:flex-row @[470px]:items-center min-w-0">
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            role="img"
            aria-label="Gráfico de dona de calificaciones: Negro de 80 a 99, Verde 100 y Rojo menor a 80"
          >
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke="rgba(203, 213, 225, 0.75)"
              strokeWidth={strokeWidth}
            />
            <g transform={`rotate(-90 ${center} ${center})`}>
              {arcs.map((arc) => {
                if (arc.count === 0) return null;
                const isHovered = hoveredId === arc.id;
                return (
                  <circle
                    key={arc.id}
                    cx={center}
                    cy={center}
                    r={radius}
                    fill="none"
                    stroke={arc.color}
                    strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                    strokeDasharray={arc.dashArray}
                    strokeDashoffset={arc.dashOffset}
                    strokeLinecap="butt"
                    opacity={hoveredId && !isHovered ? 0.35 : 1}
                    style={{ transition: 'opacity 150ms ease, stroke-width 150ms ease' }}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredId(arc.id)}
                    onMouseLeave={() => setHoveredId(null)}
                  />
                );
              })}
            </g>
          </svg>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
            <span className="font-mono-tabular text-2xl font-bold text-slate-950">
              {hoveredSeg ? hoveredSeg.count : stats.total}
            </span>
            <span className="text-[11px] font-semibold text-slate-700 leading-tight">
              {hoveredSeg
                ? `${hoveredSeg.percentage.toFixed(1)}% del total`
                : 'notas revisadas'}
            </span>
          </div>
        </div>

        <div className="w-full min-w-0 flex-1 space-y-2">
          {stats.segments.map((seg) => {
            const isHovered = hoveredId === seg.id;
            return (
              <div
                key={seg.id}
                onMouseEnter={() => setHoveredId(seg.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`flex items-center justify-between gap-2.5 rounded-xl px-3 py-2 transition-colors cursor-default min-w-0 ${
                  isHovered ? 'bg-white/95' : 'bg-white/65'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <span
                    className={`h-3.5 w-3.5 shrink-0 rounded-sm ${seg.swatchClass}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <span className={`block text-xs font-bold leading-snug ${seg.textClass}`}>
                      {seg.label}
                    </span>
                    <span className="block text-[11px] font-medium text-slate-600 font-mono-tabular">
                      {seg.rangeLabel}
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0 font-mono-tabular whitespace-nowrap">
                  <span className={`block text-xs font-bold ${seg.textClass}`}>
                    {seg.count} {seg.count === 1 ? 'nota' : 'notas'}
                  </span>
                  <span className="block text-[11px] font-semibold text-slate-700">
                    {seg.percentage.toFixed(1)}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
