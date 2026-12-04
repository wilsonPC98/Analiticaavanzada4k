import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { MonitorDown, X, Check, Copy } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'topbar' | 'sidebar';
}

export function PWAInstallButton({ variant = 'topbar' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (!showGuideModal) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuideModal(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [showGuideModal]);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) {
        setShowGuideModal(true);
      }
      return;
    }
    setShowGuideModal(true);
  };

  const handleCopyUrl = async () => {
    const inviteUrl = `${window.location.origin}/#descargar`;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      try {
        const input = document.createElement('input');
        input.value = inviteUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        setCopiedLink(true);
        window.setTimeout(() => setCopiedLink(false), 2200);
      } catch {
        // Ignore clipboard errors silently
      }
    }
  };

  const buttonClasses =
    variant === 'sidebar'
      ? 'neu-control w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-900 hover:text-blue-700 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600'
      : 'neu-control inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-900 hover:text-blue-700 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600';

  const modalContent =
    showGuideModal && typeof document !== 'undefined'
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-guide-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 backdrop-blur-sm p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowGuideModal(false);
            }}
          >
            <div className="glass-panel w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-[0_4px_12px_-2px_rgba(37,99,235,0.45)]">
                    <MonitorDown className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2
                      id="pwa-guide-title"
                      className="font-display text-lg font-bold text-slate-950"
                    >
                      {isIOS
                        ? 'Guardar en iPhone o iPad'
                        : 'Instalar como App en tu PC'}
                    </h2>
                    <p className="text-xs text-slate-700">
                      Úsala directo desde el escritorio, incluso sin internet
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowGuideModal(false)}
                  aria-label="Cerrar ventana"
                  className="neu-control flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-slate-700 hover:text-slate-950 cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {isIOS ? (
                <ol className="space-y-2.5 text-sm text-slate-800 bg-white/75 rounded-2xl p-4 border border-slate-200/70">
                  <li>
                    <strong className="text-slate-950">1.</strong> Toca el botón{' '}
                    <strong className="text-slate-950">Compartir</strong> en la barra de Safari.
                  </li>
                  <li>
                    <strong className="text-slate-950">2.</strong> Baja un poco y elige{' '}
                    <strong className="text-slate-950">«Agregar a inicio»</strong>.
                  </li>
                </ol>
              ) : (
                <div className="space-y-3 text-sm text-slate-800 bg-white/75 rounded-2xl p-4 border border-slate-200/70">
                  <p className="text-xs font-semibold text-slate-950">
                    Sigue estos 2 pasos en Google Chrome o Microsoft Edge:
                  </p>
                  <ol className="space-y-2 text-xs leading-relaxed text-slate-800">
                    <li>
                      <strong className="text-slate-950">1.</strong> Abre este enlace en una ventana normal del navegador (fuera de vistas previas).
                    </li>
                    <li>
                      <strong className="text-slate-950">2.</strong> Arriba a la derecha, en la barra donde va la dirección web, haz clic en el ícono de{' '}
                      <strong className="text-slate-950">Instalar Analítica Avanzada</strong> (o entra al menú <strong>⋮ → Guardar y compartir → Instalar página como aplicación</strong>).
                    </li>
                  </ol>

                  <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-slate-700 truncate">
                      Luego quedará un ícono directo en tu escritorio.
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyUrl}
                      className="neu-control inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-slate-900 shrink-0 cursor-pointer"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-700" aria-hidden="true" />
                          <span className="text-emerald-800">Copiado</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3 text-blue-700" aria-hidden="true" />
                          <span>Copiar enlace</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_6px_16px_-4px_rgba(37,99,235,0.45)] hover:bg-blue-700 transition-colors cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        title="Instalar Analítica Avanzada como aplicación en tu computadora"
        className={buttonClasses}
      >
        <MonitorDown className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
        <span>Instalar en PC</span>
      </button>
      {modalContent}
    </>
  );
}
