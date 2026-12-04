import { useEffect } from 'react';
import {
  Compass,
  X,
  ArrowLeft,
  ArrowRight,
  Check,
  Lightbulb,
} from 'lucide-react';
import { DashboardSection } from './Sidebar';

export type TourTargetId =
  | 'kpi-cards'
  | 'top-and-charts'
  | 'full-table'
  | 'excel-grid'
  | 'top-actions';

export interface TourStep {
  id: TourTargetId;
  section: DashboardSection;
  title: string;
  description: string;
  tip: string;
}

export const TOUR_STEPS: TourStep[] = [
  {
    id: 'kpi-cards',
    section: 'inicio',
    title: '01. Resumen rápido de tu grupo',
    description:
      'Estas 4 tarjetas te muestran al instante el promedio general, cuántos alumnos aprobaron todo (con 80 o más), cuál fue el mejor módulo y quiénes necesitan apoyo.',
    tip: 'Haz clic encima de cualquiera de las 4 tarjetas para abrir una ventana emergente con la lista exacta de esos estudiantes.',
  },
  {
    id: 'top-and-charts',
    section: 'inicio',
    title: '02. Cuadro de Honor y Gráficos',
    description:
      'En el Cuadro de Honor puedes elegir ver el Top 3, Top 5, Top 10 o escribir el número que quieras. A la derecha ves el gráfico de dona y abajo puedes comparar a cualquier estudiante frente al grupo.',
    tip: 'Recuerda los colores: Verde = 100 puntos, Negro = 80 a 99, y Rojo = menos de 80.',
  },
  {
    id: 'full-table',
    section: 'lista',
    title: '03. Buscar y corregir notas al momento',
    description:
      'Aquí tienes la lista completa de tus estudiantes. Puedes buscar por nombre, filtrar por aprobados o quienes necesitan apoyo, y ordenar las columnas haciendo clic en cada título.',
    tip: 'Si necesitas corregir una nota, haz clic directamente sobre el número de la calificación, cámbialo y presiona Enter.',
  },
  {
    id: 'excel-grid',
    section: 'excel',
    title: '04. Pegar listas completas desde Excel',
    description:
      'Esta hoja funciona igual que Excel. Copia las filas de tu archivo (Nombre, Apellido y los 6 módulos), haz clic en la primera celda y presiona Ctrl+V para cargarlas todas de golpe.',
    tip: 'También puedes usar «Pegar lista completa», agregar filas una por una o subir un archivo CSV.',
  },
  {
    id: 'top-actions',
    section: 'inicio',
    title: '05. Descargar en Excel e instalar en tu PC',
    description:
      'Cuando termines de revisar o editar, presiona «Descargar en Excel» para bajar la tabla completa con promedios y puestos. Con «Instalar en PC» la guardas como programa en tu escritorio.',
    tip: 'Tus notas se quedan guardadas automáticamente en tu computadora y puedes trabajar incluso sin internet.',
  },
];

interface GuidedTourProps {
  isOpen: boolean;
  stepIndex: number;
  onChangeStep: (nextIndex: number) => void;
  onClose: (completed?: boolean) => void;
}

export function GuidedTour({
  isOpen,
  stepIndex,
  onChangeStep,
  onClose,
}: GuidedTourProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const safeIndex = Math.max(0, Math.min(TOUR_STEPS.length - 1, stepIndex));
  const step = TOUR_STEPS[safeIndex];
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === TOUR_STEPS.length - 1;
  const progressPercent = ((safeIndex + 1) / TOUR_STEPS.length) * 100;

  return (
    <aside
      role="dialog"
      aria-label="Guía rápida paso a paso"
      className="glass-panel fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] max-w-md max-h-[calc(100vh-2rem)] overflow-y-auto rounded-3xl p-5 shadow-2xl border border-white/95 space-y-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-[0_4px_12px_-2px_rgba(37,99,235,0.45)]">
            <Compass className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <span className="block text-[11px] font-bold text-blue-700 font-mono-tabular">
              Guía interactiva · Paso {safeIndex + 1} de {TOUR_STEPS.length}
            </span>
            <h2 className="font-display text-base font-bold text-slate-950 leading-snug">
              {step.title}
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onClose(false)}
          aria-label="Cerrar guía"
          className="neu-control flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-slate-700 hover:text-slate-950 cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Barra de progreso y saltos rápidos por paso */}
      <div className="space-y-2">
        <div className="h-1.5 w-full rounded-full bg-slate-200/90 overflow-hidden">
          <div
            className="h-full rounded-full bg-blue-600 transition-all duration-200"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="flex items-center justify-between gap-1.5">
          {TOUR_STEPS.map((item, idx) => {
            const isCurrent = idx === safeIndex;
            const isDone = idx < safeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeStep(idx)}
                className={`flex-1 rounded-lg py-1 font-mono-tabular text-[11px] font-bold transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-blue-600 text-white shadow-sm'
                    : isDone
                    ? 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                    : 'bg-white/75 text-slate-700 hover:bg-white'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
        {step.description}
      </p>

      <div className="rounded-2xl bg-white/80 border border-slate-200/80 p-3 flex items-start gap-2.5">
        <Lightbulb className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" aria-hidden="true" />
        <p className="text-xs text-slate-800 leading-relaxed">
          <strong className="text-slate-950">Consejo:</strong> {step.tip}
        </p>
      </div>

      <div className="pt-1 flex items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={() => onChangeStep(safeIndex - 1)}
          disabled={isFirst}
          className="neu-control inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Anterior</span>
        </button>

        {isLast ? (
          <button
            type="button"
            onClick={() => onClose(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_16px_-4px_rgba(4,120,87,0.45)] hover:bg-emerald-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>¡Listo, empezar!</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onChangeStep(safeIndex + 1)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_16px_-4px_rgba(37,99,235,0.45)] hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Siguiente paso</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </aside>
  );
}
