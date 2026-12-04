import { useEffect } from 'react';
import { Compass, Sparkles, X, ArrowRight, ShieldCheck } from 'lucide-react';

interface WelcomeGlassModalProps {
  isOpen: boolean;
  onStartTour: () => void;
  onExploreWeb: () => void;
}

export function WelcomeGlassModal({
  isOpen,
  onStartTour,
  onExploreWeb,
}: WelcomeGlassModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onExploreWeb();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onExploreWeb]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-glass-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/38 backdrop-blur-md p-4 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onExploreWeb();
      }}
    >
      <div className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-[28px] bg-white/84 backdrop-blur-2xl border border-white/95 p-6 sm:p-8 shadow-[0_28px_72px_-16px_rgba(15,23,42,0.38),inset_0_1px_0_rgba(255,255,255,0.98)] space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-[0_8px_20px_-4px_rgba(37,99,235,0.5)]">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <span className="block text-xs font-bold text-blue-700">
                Bienvenida a Analítica Avanzada
              </span>
              <h2
                id="welcome-glass-title"
                className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-slate-950 leading-snug"
              >
                Página oficial de demostración y descarga
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onExploreWeb}
            aria-label="Cerrar bienvenida y explorar la página"
            className="neu-control flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-700 hover:text-slate-950 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-sm sm:text-[15px] text-slate-800 leading-relaxed">
          Estás en el portal web de <strong className="text-slate-950">Analítica Avanzada</strong>. Desde aquí puedes conocer la plataforma probando sus ejemplos interactivos y descargarla gratis para instalarla en tu computadora o celular.
        </p>

        <div className="rounded-2xl bg-white/75 border border-white/90 p-4 space-y-2.5 shadow-sm">
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-800">
            <Compass className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">
              <strong className="text-slate-950">¿Quieres ver cómo funciona primero?</strong>{' '}
              Inicia la guía rápida de 7 pasos: te mostraremos cada espacio del panel con ejemplos y, al terminar, volverás aquí para descargar la app o seguir explorando la web.
            </p>
          </div>
          <div className="flex items-start gap-2.5 text-xs text-emerald-900 pt-1 border-t border-slate-200/70">
            <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              App segura para PC y móvil · Sin archivos .exe ni alertas de antivirus · Funciona sin internet.
            </span>
          </div>
        </div>

        <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <button
            type="button"
            onClick={onStartTour}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white shadow-[0_10px_24px_-4px_rgba(37,99,235,0.5)] hover:bg-blue-700 active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap"
          >
            <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Iniciar guía paso a paso</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onExploreWeb}
            className="neu-control inline-flex items-center justify-center rounded-2xl px-4 py-3.5 text-xs sm:text-sm font-semibold text-slate-900 hover:text-blue-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            Explorar la página web
          </button>
        </div>

        <p className="pt-2 border-t border-slate-200/70 text-[11px] font-medium text-slate-700 text-center">
          Desarrollado por <strong className="text-blue-700">Wilpuc Tech</strong> — Innovación y herramientas digitales a tu alcance
        </p>
      </div>
    </div>
  );
}
