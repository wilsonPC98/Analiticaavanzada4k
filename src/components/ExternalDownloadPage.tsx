import { useState } from 'react';
import {
  MonitorDown,
  ShieldCheck,
  Lock,
  ArrowRight,
  Copy,
  Check,
  FileSpreadsheet,
  Compass,
  Mail,
  Sparkles,
} from 'lucide-react';
import {
  EXAMPLE_DATASETS,
  ExampleDataset,
  getTopRankBadgeClass,
} from '../data/students';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface ExternalDownloadPageProps {
  onEnterWithExample: (
    dataset: ExampleDataset,
    targetSection: 'inicio' | 'lista'
  ) => void;
  onStartTour: () => void;
  onOpenInstallInfo?: () => void;
}

export function ExternalDownloadPage({
  onEnterWithExample,
  onStartTour,
  onOpenInstallInfo,
}: ExternalDownloadPageProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showInstallSteps, setShowInstallSteps] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const contactEmail = 'negociosapk01@gmail.com';
  const shareUrl =
    typeof window !== 'undefined' ? window.location.origin : '/';

  const handleInstallAction = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) {
        setShowInstallSteps(true);
      }
      return;
    }
    setShowInstallSteps((prev) => !prev);
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2400);
    } catch {
      try {
        const input = document.createElement('input');
        input.value = shareUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        setCopiedUrl(true);
        window.setTimeout(() => setCopiedUrl(false), 2400);
      } catch {
        // Ignore clipboard errors silently
      }
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      try {
        const input = document.createElement('input');
        input.value = contactEmail;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        setCopiedEmail(true);
        window.setTimeout(() => setCopiedEmail(false), 2400);
      } catch {
        // Ignore clipboard errors silently
      }
    }
  };

  const previewStudents = EXAMPLE_DATASETS[0].students.slice(0, 4);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Encabezado externo limpio: marca — enlaces — 1 acción principal */}
      <header className="w-full border-b border-slate-200/70 bg-white/55 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-4 flex items-center justify-between gap-8">
          <a
            href="/#descargar"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-950 whitespace-nowrap shrink-0"
          >
            Analítica Avanzada
          </a>

          <nav
            aria-label="Secciones de la página"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-700"
          >
            <a
              href="#descarga"
              className="hover:text-slate-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Descarga
            </a>
            <a
              href="#seguridad"
              className="hover:text-slate-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Seguridad y permisos
            </a>
            <a
              href="#ejemplos"
              className="hover:text-slate-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Ejemplos
            </a>
            <a
              href="#pasos"
              className="hover:text-slate-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Cómo instalar
            </a>
            <a
              href="#contacto"
              className="hover:text-slate-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Contacto
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onStartTour}
              className="neu-control inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Ver guía paso a paso</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-6xl px-5 sm:px-8 py-10 sm:py-14 space-y-16">
        {/* Hero: Propuesta clara + botón principal de descarga + vista previa visual */}
        <section
          id="descarga"
          className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-center"
        >
          <div className="lg:col-span-7 space-y-6">
            <h1
              className="font-display font-extrabold tracking-tight text-slate-950 leading-[1.12] max-w-2xl"
              style={{ fontSize: 'clamp(2.1rem, 4vw, 3.25rem)' }}
            >
              Organiza y analiza las notas de tu clase directo en tu computadora
            </h1>

            <p className="text-base text-slate-700 leading-relaxed max-w-xl">
              Una aplicación sencilla pensada para docentes: pega tus calificaciones desde Excel, descubre al instante quién aprobó todo, quién necesita apoyo y consulta el Top de mejores promedios. Funciona sin internet y guarda todo en tu propio equipo.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {isInstalled ? (
                <button
                  type="button"
                  onClick={() => onEnterWithExample(EXAMPLE_DATASETS[0], 'inicio')}
                  className="inline-flex items-center gap-2.5 rounded-2xl bg-emerald-700 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_8px_20px_-4px_rgba(4,120,87,0.45)] hover:bg-emerald-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Abrir mi aplicación</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleInstallAction}
                  className="inline-flex items-center gap-2.5 rounded-2xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_24px_-4px_rgba(37,99,235,0.5)] transition-all hover:bg-blue-700 active:scale-[0.99] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                  <MonitorDown className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isInstallable
                      ? 'Descargar e Instalar en PC'
                      : isIOS
                      ? 'Cómo guardar en iPhone / iPad'
                      : 'Descargar App para PC o Móvil'}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={handleCopyShareLink}
                className="neu-control inline-flex items-center gap-2 rounded-2xl px-4 py-3.5 text-xs font-semibold text-slate-900 hover:text-blue-700 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                {copiedUrl ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    <span className="text-emerald-800">Enlace copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-blue-700" aria-hidden="true" />
                    <span>Copiar este enlace</span>
                  </>
                )}
              </button>
            </div>

            {showInstallSteps && !isInstalled && (
              <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-2 text-xs text-slate-800">
                <p className="font-bold text-slate-950">
                  {isIOS
                    ? 'En iPhone o iPad (Safari):'
                    : 'Instalación segura desde tu navegador (sin descargar archivos .exe):'}
                </p>
                {isIOS ? (
                  <p className="leading-relaxed">
                    1. Toca el botón <strong>Compartir</strong> en Safari. · 2. Elige <strong>«Agregar a inicio»</strong> y confirma para tener el ícono en tu pantalla.
                  </p>
                ) : (
                  <p className="leading-relaxed">
                    Abre esta página en <strong>Google Chrome</strong> o <strong>Microsoft Edge</strong> y haz clic en el ícono de <strong>Instalar</strong> que aparece arriba a la derecha en la barra de direcciones (o en el menú <strong>⋮ → Guardar y compartir → Instalar Analítica Avanzada</strong>).
                  </p>
                )}
              </div>
            )}

            <p className="text-xs font-medium text-slate-700">
              Compatible con Windows, Mac, Android y iPhone · Sin registro · Sin anuncios
            </p>
          </div>

          {/* Vista previa ilustrativa con datos ficticios */}
          <div className="lg:col-span-5">
            <div className="glass-panel rounded-3xl p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-200/80 pb-4">
                <div>
                  <span className="text-xs font-semibold text-slate-700">
                    Vista previa del resumen
                  </span>
                  <h2 className="font-display text-lg font-bold text-slate-950">
                    Top Mejores Promedios (Ejemplo)
                  </h2>
                </div>
                <span className="font-mono-tabular text-xl font-bold text-blue-700">
                  96.92
                </span>
              </div>

              <div className="space-y-3">
                {previewStudents.map((st, index) => {
                  const vals = Object.values(st.grades);
                  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
                  const rank = index + 1;
                  return (
                    <div
                      key={st.id}
                      className="flex items-center justify-between gap-3 py-1.5 border-b border-slate-200/60 last:border-b-0"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono-tabular text-xs font-bold ${getTopRankBadgeClass(
                            rank
                          )}`}
                        >
                          #{rank}
                        </span>
                        <span className="text-sm font-medium text-slate-950 truncate">
                          {st.nombre} {st.apellido}
                        </span>
                      </div>
                      <span className="font-mono-tabular text-sm font-bold text-slate-950 shrink-0">
                        {avg.toFixed(1)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 flex items-center justify-between text-xs text-slate-700">
                <span>100 en verde · 80-99 en negro · &lt;80 en rojo</span>
                <button
                  type="button"
                  onClick={() => onEnterWithExample(EXAMPLE_DATASETS[0], 'inicio')}
                  className="font-semibold text-blue-700 hover:underline cursor-pointer whitespace-nowrap"
                >
                  Probar ahora →
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Seguridad: Antivirus y Permisos (Bento asimétrico 2 + 1) */}
        <section id="seguridad" className="scroll-mt-12 space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-slate-950">
              Seguridad comprobada para tu computadora y teléfono
            </h2>
            <p className="text-sm text-slate-700">
              Diseñada para instalarse limpio sin bloquear antivirus ni pedir permisos innecesarios.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="glass-panel rounded-3xl p-6 lg:col-span-2 space-y-3">
              <div className="flex items-center gap-2.5 text-emerald-800">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                <h3 className="font-display text-base font-bold text-slate-950">
                  01. Libre de alertas de antivirus y sin archivos .exe
                </h3>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                A diferencia de los programas tradicionales descargados de internet que vienen en archivos <span className="font-mono-tabular font-semibold">.exe</span> o <span className="font-mono-tabular font-semibold">.zip</span> y hacen saltar Windows Defender o el antivirus del PC, esta aplicación se instala directamente mediante tecnología web oficial de Google Chrome, Microsoft Edge y Apple Safari. No ejecuta programas ocultos ni modifica archivos del sistema.
              </p>
            </div>

            <div className="glass-panel rounded-3xl p-6 space-y-3">
              <div className="flex items-center gap-2.5 text-blue-700">
                <Lock className="h-5 w-5" aria-hidden="true" />
                <h3 className="font-display text-base font-bold text-slate-950">
                  02. Cero permisos invasivos
                </h3>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                No pide acceso a cámara, micrófono, ubicación, contactos ni notificaciones. Todas las notas que escribas o pegues se quedan guardadas únicamente en tu navegador.
              </p>
            </div>
          </div>
        </section>

        {/* Ejemplos listos para probar con nombres ficticios */}
        <section id="ejemplos" className="scroll-mt-12 space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-slate-950">
              Prueba distintos ejemplos antes de cargar tu grupo
            </h2>
            <p className="text-sm text-slate-700">
              Todos estos ejemplos usan nombres inventados para practicar. Elige uno para abrir el panel y ver cómo calcula los promedios, gráficos y alertas.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {EXAMPLE_DATASETS.map((dataset) => (
              <article
                key={dataset.id}
                className="glass-panel rounded-3xl p-5 flex flex-col justify-between gap-5"
              >
                <div className="space-y-2">
                  <h3 className="font-display text-base font-bold text-slate-950">
                    {dataset.title}
                  </h3>
                  <p className="text-xs font-semibold text-blue-700">
                    {dataset.subtitle}
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {dataset.highlight}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200/70 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onEnterWithExample(dataset, 'inicio')}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Probar ejemplo</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onEnterWithExample(dataset, 'lista')}
                    className="neu-control rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 hover:text-blue-700 whitespace-nowrap cursor-pointer"
                  >
                    Ver tabla
                  </button>
                </div>
              </article>
            ))}

            <article className="glass-panel rounded-3xl p-5 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  <h3 className="font-display text-base font-bold text-slate-950">
                    Tu Lista Real (en la App)
                  </h3>
                </div>
                <p className="text-xs font-semibold text-emerald-800">
                  Disponible al instalar en PC o móvil
                </p>
                <p className="text-xs text-slate-700 leading-relaxed">
                  Al descargar e instalar la app en tu equipo se desbloquea la hoja en blanco para escribir o pegar tus estudiantes desde Excel con Ctrl+V.
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200/70">
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenInstallInfo) {
                      onOpenInstallInfo();
                    } else {
                      handleInstallAction();
                    }
                  }}
                  className="neu-control w-full inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-blue-700 hover:text-blue-900 cursor-pointer whitespace-nowrap"
                >
                  <MonitorDown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Descargar App para usar</span>
                </button>
              </div>
            </article>
          </div>
        </section>

        {/* Instrucciones claras por dispositivo */}
        <section id="pasos" className="scroll-mt-12 space-y-5">
          <h2 className="font-display text-2xl font-bold text-slate-950">
            Cómo instalarla en 30 segundos
          </h2>

          <div className="glass-panel rounded-3xl p-6 grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-slate-200/80">
            <div className="space-y-2 md:pr-5">
              <h3 className="font-display text-sm font-bold text-slate-950">
                01. En PC con Windows o Mac
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed">
                Abre este enlace en <strong>Google Chrome</strong> o <strong>Microsoft Edge</strong>, haz clic en <strong>«Descargar e Instalar en PC»</strong> (o en el ícono de instalar en la barra de direcciones) y acepta. Quedará un acceso directo en tu escritorio.
              </p>
            </div>

            <div className="space-y-2 pt-4 md:pt-0 md:px-5">
              <h3 className="font-display text-sm font-bold text-slate-950">
                02. En celular o tablet Android
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed">
                Abre el enlace en <strong>Chrome</strong> y presiona el botón de descarga arriba (o abre el menú <strong>⋮ → Instalar aplicación</strong>). Aparecerá con su ícono entre tus apps.
              </p>
            </div>

            <div className="space-y-2 pt-4 md:pt-0 md:pl-5">
              <h3 className="font-display text-sm font-bold text-slate-950">
                03. En iPhone o iPad
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed">
                Abre el enlace en <strong>Safari</strong>, toca el botón <strong>Compartir</strong> (cuadro con flecha hacia arriba) y selecciona <strong>«Agregar a inicio»</strong>.
              </p>
            </div>
          </div>
        </section>

        {/* Credenciales del creador y contacto directo */}
        <section id="contacto" className="scroll-mt-12 space-y-5">
          <div className="space-y-1">
            <span className="text-xs font-bold text-blue-700 uppercase tracking-wide">
              Creador y Soluciones Digitales
            </span>
            <h2 className="font-display text-2xl font-bold text-slate-950">
              Wilpuc Tech — Innovación y herramientas digitales a tu alcance
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="glass-panel rounded-3xl p-6 lg:col-span-7 flex flex-col justify-between gap-4 min-w-0 overflow-hidden">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-[0_6px_16px_-4px_rgba(37,99,235,0.45)]">
                    <Sparkles className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-base sm:text-lg font-bold text-slate-950">
                      Wilpuc Tech
                    </h3>
                    <p className="text-xs font-semibold text-blue-700">
                      Desarrollo de aplicaciones y herramientas digitales
                    </p>
                  </div>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">
                  Creamos herramientas digitales prácticas pensadas para simplificar el trabajo diario. En <strong className="text-slate-950">Wilpuc Tech</strong> diseñamos aplicaciones educativas, paneles de análisis de datos, hojas interactivas tipo Excel y soluciones web a la medida para docentes, profesionales y negocios.
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200/70 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-slate-800">
                <span>• Aplicaciones educativas</span>
                <span>• Herramientas para productividad y Excel</span>
                <span>• Desarrollo web y apps a medida</span>
              </div>
            </div>

            <div className="glass-panel rounded-3xl p-6 lg:col-span-5 flex flex-col justify-between gap-5 min-w-0 overflow-hidden">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-blue-700">
                  <Mail className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <h3 className="font-display text-base font-bold text-slate-950">
                    ¿Necesitas una herramienta similar?
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  Si buscas una aplicación personalizada para tu escuela, curso o empresa, o tienes alguna consulta, escríbeme directamente por correo:
                </p>
                <p className="font-mono-tabular text-sm font-bold text-slate-950 break-all pt-1">
                  {contactEmail}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-200/70">
                <a
                  href={`mailto:${contactEmail}?subject=Consulta%20-%20Wilpuc%20Tech`}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_6px_16px_-4px_rgba(37,99,235,0.45)] hover:bg-blue-700 transition-colors whitespace-nowrap"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Enviar correo</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="neu-control inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 hover:text-blue-700 whitespace-nowrap cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                      <span className="text-emerald-800">Correo copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                      <span>Copiar correo</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200/70 bg-white/45 py-6">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-medium text-slate-700 text-center sm:text-left">
          <span className="font-display font-bold text-slate-950">
            Wilpuc Tech — Innovación y herramientas digitales a tu alcance
          </span>
          <span>
            Contacto:{' '}
            <a
              href={`mailto:${contactEmail}`}
              className="font-semibold text-blue-700 hover:underline"
            >
              {contactEmail}
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}
