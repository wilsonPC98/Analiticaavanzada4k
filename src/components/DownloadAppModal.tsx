import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  MonitorDown,
  ShieldCheck,
  X,
  Check,
  ExternalLink,
  Copy,
  Sparkles,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export type DownloadModalReason = 'tour-complete' | 'demo-limit' | 'install';

interface DownloadAppModalProps {
  reason: DownloadModalReason | null;
  onClose: () => void;
  onOpenExternalPage: () => void;
}

export function DownloadAppModal({
  reason,
  onClose,
  onOpenExternalPage,
}: DownloadAppModalProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showManualSteps, setShowManualSteps] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (!reason) {
      setShowManualSteps(false);
      return;
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [reason, onClose]);

  if (!reason || typeof document === 'undefined') return null;

  const isTourComplete = reason === 'tour-complete';
  const isDemoLimit = reason === 'demo-limit';

  const titleText = isTourComplete
    ? '¡Guía completada! Descarga la aplicación'
    : isDemoLimit
    ? 'Trabaja con tus alumnos en la App instalada'
    : 'Descargar Analítica Avanzada en tu equipo';

  const subtitleText = isTourComplete
    ? 'En esta web solo exploras ejemplos. Descarga la aplicación en tu PC o celular para cargar tus propios estudiantes, editar notas y trabajar sin internet.'
    : isDemoLimit
    ? 'Desde la web solo puedes interactuar con los ejemplos de muestra. Instala la app gratis en tu computadora o móvil para pegar tus listas desde Excel y guardar tu trabajo.'
    : 'Instálala directo desde tu navegador en segundos, sin archivos peligrosos ni alertas de antivirus.';

  const handleInstallClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        onClose();
        return;
      }
    }
    setShowManualSteps(true);
  };

  const handleCopyDownloadUrl = async () => {
    const url = `${window.location.origin}/#descargar`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      try {
        const input = document.createElement('input');
        input.value = url;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        setCopiedLink(true);
        window.setTimeout(() => setCopiedLink(false), 2400);
      } catch {
        // Ignore clipboard errors silently
      }
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="download-app-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-3xl bg-white border-2 border-blue-100 p-6 sm:p-7 shadow-[0_28px_70px_-14px_rgba(15,23,42,0.48)] space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-md ${
                isTourComplete
                  ? 'bg-emerald-700 shadow-emerald-700/30'
                  : 'bg-blue-600 shadow-blue-600/30'
              }`}
            >
              {isTourComplete ? (
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              ) : (
                <MonitorDown className="h-5 w-5" aria-hidden="true" />
              )}
            </div>

            <div className="min-w-0">
              <span className="block text-[11px] font-bold text-blue-700 uppercase tracking-wide">
                {isTourComplete
                  ? 'Siguiente paso recomendado'
                  : isDemoLimit
                  ? 'Modo Demostración Web'
                  : 'Instalación segura'}
              </span>
              <h2
                id="download-app-modal-title"
                className="font-display text-lg sm:text-xl font-bold text-slate-950 leading-snug mt-0.5"
              >
                {titleText}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana de descarga"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-950 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-sm text-slate-700 leading-relaxed">
          {subtitleText}
        </p>

        {/* Botón principal de descarga */}
        <div className="space-y-2.5">
          {isInstalled ? (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-center gap-3 text-emerald-900">
              <Check className="h-5 w-5 text-emerald-700 shrink-0" aria-hidden="true" />
              <span className="text-sm font-semibold">
                ¡Ya tienes Analítica Avanzada instalada en este dispositivo!
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleInstallClick}
              className="w-full inline-flex items-center justify-center gap-2.5 rounded-2xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white shadow-[0_10px_24px_-4px_rgba(37,99,235,0.5)] hover:bg-blue-700 active:scale-[0.99] transition-all cursor-pointer"
            >
              <MonitorDown className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {isInstallable
                  ? 'Descargar e Instalar App ahora'
                  : isIOS
                  ? 'Ver pasos para guardar en iPhone / iPad'
                  : 'Descargar App para PC o Móvil'}
              </span>
            </button>
          )}

          <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200/80 px-3.5 py-2.5 flex items-center gap-2.5 text-xs text-emerald-950">
            <ShieldCheck
              className="h-4 w-4 text-emerald-700 shrink-0"
              aria-hidden="true"
            />
            <span>
              <strong>Sin archivos .exe ni antivirus:</strong> se instala limpio y tus notas se guardan solo en tu equipo.
            </span>
          </div>
        </div>

        {/* Instrucciones claras si el navegador requiere toque en la barra */}
        {(showManualSteps || !isInstallable) && !isInstalled && (
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs text-slate-800">
            <p className="font-bold text-slate-950">
              {isIOS
                ? 'Cómo instalar en iPhone o iPad (Safari):'
                : 'Cómo instalar en 2 pasos (Chrome / Edge / Android):'}
            </p>
            {isIOS ? (
              <p className="leading-relaxed">
                1. Toca el botón <strong>Compartir</strong> en Safari. · 2. Elige <strong>«Agregar a inicio»</strong> y confirma para abrirla como aplicación.
              </p>
            ) : (
              <p className="leading-relaxed">
                1. Haz clic en el ícono de <strong>Instalar</strong> que aparece arriba a la derecha en la barra de direcciones (o abre el menú <strong>⋮ → Guardar y compartir → Instalar Analítica Avanzada</strong>). · 2. Acepta y quedará lista en tu escritorio.
              </p>
            )}
          </div>
        )}

        {/* Opciones secundarias */}
        <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenExternalPage}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <ExternalLink className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
              <span>Página de descarga</span>
            </button>

            <button
              type="button"
              onClick={handleCopyDownloadUrl}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  <span className="text-emerald-800">Enlace copiado</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                  <span>Copiar enlace</span>
                </>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-xs font-semibold text-slate-700 hover:text-slate-950 hover:underline px-2 py-1.5 cursor-pointer"
          >
            Seguir viendo ejemplos
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
