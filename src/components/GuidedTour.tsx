import { useEffect, useLayoutEffect, useRef, useState, useCallback } from 'react';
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
  | 'top-honor'
  | 'grade-donut'
  | 'module-charts'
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
    title: '01. Tarjetas de resumen rápido',
    description:
      'Aquí ves al instante el promedio del grupo, cuántos alumnos aprobaron todo (con 80 o más), el mejor módulo y quiénes necesitan apoyo.',
    tip: 'Haz clic encima de cualquiera de estas 4 tarjetas para abrir la lista exacta de esos estudiantes.',
  },
  {
    id: 'top-honor',
    section: 'inicio',
    title: '02. Cuadro de Honor (Top N)',
    description:
      'Muestra los mejores promedios del curso ordenados del #1 en adelante. Puedes elegir Top 3, Top 5, Top 10 o escribir el número que quieras arriba a la derecha.',
    tip: 'Toca cualquier fila de estudiante o «Ver detalle» para revisar sus 6 módulos en grande.',
  },
  {
    id: 'grade-donut',
    section: 'inicio',
    title: '03. Gráfico de dona y colores',
    description:
      'Resume todas las notas del grupo de un vistazo usando tres colores fáciles de recordar: Verde para 100, Negro para 80 a 99 y Rojo para menor de 80.',
    tip: 'Mientras menos rojo veas en el anillo, más cerca está todo el grupo de aprobar el curso completo.',
  },
  {
    id: 'module-charts',
    section: 'inicio',
    title: '04. Comparación por cada módulo',
    description:
      'A la izquierda ves el promedio o porcentaje de aprobados en cada módulo (M1 al M6). A la derecha puedes elegir un alumno y compararlo frente al grupo.',
    tip: 'Pasa el cursor sobre cualquier barra o punto del gráfico para ver los valores exactos.',
  },
  {
    id: 'full-table',
    section: 'lista',
    title: '05. Lista completa y edición rápida',
    description:
      'En esta tabla buscas alumnos por nombre, filtras entre aprobados o quienes necesitan apoyo y ordenas cualquier columna haciendo clic en su título.',
    tip: 'Para corregir una nota al instante, haz clic directo encima del número, escribe la nueva nota y presiona Enter.',
  },
  {
    id: 'excel-grid',
    section: 'excel',
    title: '06. Hoja tipo Excel (en la App)',
    description:
      'Así se ve la hoja para cargar tus estudiantes reales: en la aplicación instalada solo copias tus filas de Excel y presionas Ctrl+V para analizarlas al instante.',
    tip: 'En esta página web solo puedes mirar ejemplos. Descarga la App en tu PC o celular para pegar y guardar tu grupo real.',
  },
  {
    id: 'top-actions',
    section: 'inicio',
    title: '07. Descargar la App e iniciar',
    description:
      'Aquí arriba tienes el acceso directo para descargar e instalar la aplicación en tu computadora o teléfono, además de copiar el enlace para compartir.',
    tip: 'Al terminar este último paso te mostraremos el botón directo de descarga para que empieces a trabajar con tus alumnos.',
  },
];

interface GuidedTourProps {
  isOpen: boolean;
  stepIndex: number;
  isDemoMode?: boolean;
  onChangeStep: (nextIndex: number) => void;
  onClose: (completed?: boolean) => void;
}

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
  right: number;
  bottom: number;
}

export function GuidedTour({
  isOpen,
  stepIndex,
  isDemoMode = true,
  onChangeStep,
  onClose,
}: GuidedTourProps) {
  const safeIndex = Math.max(0, Math.min(TOUR_STEPS.length - 1, stepIndex));
  const step = TOUR_STEPS[safeIndex];
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === TOUR_STEPS.length - 1;
  const progressPercent = ((safeIndex + 1) / TOUR_STEPS.length) * 100;

  const cardRef = useRef<HTMLElement | null>(null);
  const [targetRect, setTargetRect] = useState<RectBox | null>(null);
  const [cardSize, setCardSize] = useState<{ width: number; height: number }>({
    width: 400,
    height: 360,
  });

  const measureTarget = useCallback(() => {
    if (!isOpen) return;
    const el = document.querySelector<HTMLElement>(
      `[data-tour-target="${step.id}"]`
    );
    if (!el) {
      setTargetRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    setTargetRect({
      top: r.top,
      left: r.left,
      width: r.width,
      height: r.height,
      right: r.right,
      bottom: r.bottom,
    });
  }, [isOpen, step.id]);

  // Esc para cerrar
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  // Al abrir o cambiar de paso: esperar render de la sección, hacer scroll al espacio exacto y seguir su posición
  useEffect(() => {
    if (!isOpen) {
      setTargetRect(null);
      return;
    }

    let resizeObs: ResizeObserver | null = null;
    let settleTimer: number | undefined;
    let intervalId: number | undefined;

    const findAndScroll = () => {
      const el = document.querySelector<HTMLElement>(
        `[data-tour-target="${step.id}"]`
      );
      if (!el) {
        setTargetRect(null);
        return;
      }

      const rect = el.getBoundingClientRect();
      const tallTarget = rect.height > window.innerHeight * 0.62;
      el.scrollIntoView({
        behavior: 'smooth',
        block: tallTarget ? 'start' : 'center',
        inline: 'nearest',
      });

      measureTarget();

      if (typeof ResizeObserver !== 'undefined') {
        resizeObs = new ResizeObserver(() => measureTarget());
        resizeObs.observe(el);
      }

      // Seguir recalculando mientras dura la animación del smooth scroll
      let ticks = 0;
      intervalId = window.setInterval(() => {
        measureTarget();
        ticks += 1;
        if (ticks >= 16 && intervalId) {
          window.clearInterval(intervalId);
        }
      }, 45);
    };

    settleTimer = window.setTimeout(findAndScroll, 80);

    const handleSync = () => measureTarget();
    window.addEventListener('scroll', handleSync, true);
    window.addEventListener('resize', handleSync);

    return () => {
      if (settleTimer) window.clearTimeout(settleTimer);
      if (intervalId) window.clearInterval(intervalId);
      if (resizeObs) resizeObs.disconnect();
      window.removeEventListener('scroll', handleSync, true);
      window.removeEventListener('resize', handleSync);
    };
  }, [isOpen, step.id, step.section, measureTarget]);

  // Medir el tamaño real del cuadro de guía para ubicarlo sin tapar la zona resaltada
  useLayoutEffect(() => {
    if (!isOpen || !cardRef.current) return;
    const updateSize = () => {
      if (!cardRef.current) return;
      const r = cardRef.current.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        setCardSize({ width: r.width, height: r.height });
      }
    };
    updateSize();
    if (typeof ResizeObserver !== 'undefined') {
      const obs = new ResizeObserver(updateSize);
      obs.observe(cardRef.current);
      return () => obs.disconnect();
    }
  }, [isOpen, safeIndex]);

  if (!isOpen) return null;

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 720;
  const margin = 16;
  const gap = 18;
  const cardW = Math.min(416, vw - margin * 2);
  const cardH = Math.min(cardSize.height || 360, vh - margin * 2);

  // Calcular posición inteligente para no cubrir el área destacada ni salirse de la pantalla
  let dialogTop = Math.max(margin, vh - cardH - margin);
  let dialogLeft = Math.max(margin, vw - cardW - margin);

  if (targetRect && vw >= 640) {
    const spaceBelow = vh - targetRect.bottom;
    const spaceAbove = targetRect.top;
    const spaceRight = vw - targetRect.right;
    const spaceLeft = targetRect.left;

    if (spaceBelow >= cardH + gap) {
      dialogTop = targetRect.bottom + gap;
      dialogLeft = Math.min(
        Math.max(margin, targetRect.left),
        vw - cardW - margin
      );
    } else if (spaceAbove >= cardH + gap) {
      dialogTop = targetRect.top - cardH - gap;
      dialogLeft = Math.min(
        Math.max(margin, targetRect.left),
        vw - cardW - margin
      );
    } else if (spaceRight >= cardW + gap) {
      dialogLeft = targetRect.right + gap;
      dialogTop = Math.min(
        Math.max(margin, targetRect.top),
        vh - cardH - margin
      );
    } else if (spaceLeft >= cardW + gap) {
      dialogLeft = targetRect.left - cardW - gap;
      dialogTop = Math.min(
        Math.max(margin, targetRect.top),
        vh - cardH - margin
      );
    } else {
      // Zona muy grande (ej. tabla completa): fijar en esquina inferior derecha
      dialogTop = Math.max(margin, vh - cardH - margin);
      dialogLeft = Math.max(margin, vw - cardW - margin);
    }
  } else if (!targetRect) {
    // Sin elemento específico visible: centrar suavemente
    dialogTop = Math.max(margin, (vh - cardH) / 2);
    dialogLeft = Math.max(margin, (vw - cardW) / 2);
  } else {
    // En móviles (< 640px): abajo centrado limpio
    dialogTop = Math.max(margin, vh - cardH - margin);
    dialogLeft = Math.max(margin, (vw - cardW) / 2);
  }

  // Coordenadas del recorte luminoso (Spotlight) ajustadas al viewport
  const pad = 8;
  const spotTop = targetRect ? Math.max(4, targetRect.top - pad) : 0;
  const spotLeft = targetRect ? Math.max(4, targetRect.left - pad) : 0;
  const spotRight = targetRect
    ? Math.min(vw - 4, targetRect.right + pad)
    : 0;
  const spotBottom = targetRect
    ? Math.min(vh - 4, targetRect.bottom + pad)
    : 0;
  const spotWidth = Math.max(0, spotRight - spotLeft);
  const spotHeight = Math.max(0, spotBottom - spotTop);
  const hasVisibleSpotlight =
    Boolean(targetRect) && spotWidth > 20 && spotHeight > 20;

  return (
    <>
      {/* Foco luminoso (Spotlight) que oscurece el resto y resalta SOLO el espacio del paso actual */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-40 pointer-events-none overflow-hidden"
      >
        {hasVisibleSpotlight ? (
          <>
            <div
              className="fixed rounded-[24px] transition-all duration-300 ease-out"
              style={{
                top: `${spotTop}px`,
                left: `${spotLeft}px`,
                width: `${spotWidth}px`,
                height: `${spotHeight}px`,
                boxShadow:
                  '0 0 0 9999px rgba(15, 23, 42, 0.56), 0 0 0 3px #2563eb, 0 0 28px rgba(37, 99, 235, 0.45)',
              }}
            />
            <div
              className="fixed z-40 inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-3 py-1 text-[11px] font-bold text-white shadow-lg transition-all duration-300 ease-out"
              style={{
                top: `${spotTop > 34 ? spotTop - 15 : spotTop + 10}px`,
                left: `${Math.min(vw - 190, Math.max(12, spotLeft + 14))}px`,
              }}
            >
              <span>Espacio activo · Paso {safeIndex + 1}</span>
            </div>
          </>
        ) : (
          <div className="fixed inset-0 bg-slate-900/50 transition-opacity" />
        )}
      </div>

      {/* Tarjeta de guía 100% opaca (sin transparencias que mezclen el texto de atrás) */}
      <aside
        ref={cardRef}
        role="dialog"
        aria-label="Guía rápida paso a paso"
        style={{
          top: `${Math.round(dialogTop)}px`,
          left: `${Math.round(dialogLeft)}px`,
          width: `${Math.round(cardW)}px`,
        }}
        className="fixed z-50 max-h-[calc(100vh-2rem)] overflow-y-auto rounded-3xl bg-white p-5 border-2 border-blue-200 shadow-[0_24px_64px_-12px_rgba(15,23,42,0.48)] space-y-4 transition-all duration-300 ease-out"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-[0_4px_12px_-2px_rgba(37,99,235,0.45)]">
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
            title="Cerrar guía"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-950 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Barra de progreso y saltos rápidos por paso */}
        <div className="space-y-2">
          <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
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
                  aria-label={`Ir al paso ${idx + 1}: ${item.title}`}
                  className={`flex-1 rounded-lg py-1 font-mono-tabular text-[11px] font-bold transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-blue-600 text-white shadow-sm'
                      : isDone
                      ? 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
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

        <div className="rounded-2xl bg-blue-50 border border-blue-200 p-3 flex items-start gap-2.5">
          <Lightbulb
            className="h-4 w-4 shrink-0 text-amber-700 mt-0.5"
            aria-hidden="true"
          />
          <p className="text-xs text-slate-900 leading-relaxed">
            <strong className="text-slate-950">Consejo:</strong> {step.tip}
          </p>
        </div>

        <div className="pt-1 flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => onChangeStep(safeIndex - 1)}
            disabled={isFirst}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap transition-colors"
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
              <span>
                {isDemoMode ? 'Finalizar e ir a descargar' : '¡Listo, empezar!'}
              </span>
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
    </>
  );
}
