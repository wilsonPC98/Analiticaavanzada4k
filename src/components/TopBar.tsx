import {
  PanelLeftOpen,
  FileSpreadsheet,
  Download,
  Share2,
  Compass,
  MonitorDown,
  ArrowLeft,
} from 'lucide-react';
import { DashboardSection } from './Sidebar';

interface TopBarProps {
  activeSection: DashboardSection;
  sidebarOpen: boolean;
  highlighted?: boolean;
  isDemoMode?: boolean;
  onOpenSidebar: () => void;
  onNavigateExcel: () => void;
  onCopyInviteLink: () => void;
  onExportCsv: () => void;
  onStartTour: () => void;
  onOpenDownloadModal: () => void;
  onBackToWebLanding?: () => void;
}

const SECTION_TITLES: Record<DashboardSection, string> = {
  inicio: 'Inicio · Resumen del grupo',
  lista: 'Lista de estudiantes y notas',
  excel: 'Escribir o pegar notas',
};

export function TopBar({
  activeSection,
  sidebarOpen,
  highlighted = false,
  isDemoMode = true,
  onOpenSidebar,
  onNavigateExcel,
  onCopyInviteLink,
  onExportCsv,
  onStartTour,
  onOpenDownloadModal,
  onBackToWebLanding,
}: TopBarProps) {
  return (
    <header
      data-tour-target="top-actions"
      className={`glass-panel rounded-2xl px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3 min-w-0 overflow-hidden transition-shadow ${
        highlighted ? 'ring-2 ring-blue-600 ring-offset-2' : ''
      }`}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {!sidebarOpen && (
          <button
            type="button"
            onClick={onOpenSidebar}
            title="Mostrar menú lateral"
            aria-label="Mostrar menú lateral"
            className="neu-control inline-flex h-8 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold text-slate-800 hover:text-blue-700 shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Menú</span>
          </button>
        )}

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="font-display font-bold text-slate-950 whitespace-nowrap shrink-0">
            Analítica Avanzada
          </span>
          <span className="text-slate-600 shrink-0" aria-hidden="true">
            /
          </span>
          <span className="text-slate-700 font-medium truncate">
            {SECTION_TITLES[activeSection]}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0 max-w-full">
        {isDemoMode && onBackToWebLanding && (
          <button
            type="button"
            onClick={onBackToWebLanding}
            className="neu-control inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 hover:text-blue-700 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Volver a la página</span>
          </button>
        )}

        <button
          type="button"
          onClick={onStartTour}
          title="Abrir guía paso a paso de la plataforma"
          className="neu-control inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Guía</span>
        </button>

        <button
          type="button"
          onClick={onCopyInviteLink}
          title="Copiar enlace de la página de descarga para enviar"
          className="neu-control hidden xl:inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 hover:text-blue-700 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <Share2 className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
          <span>Enviar enlace</span>
        </button>

        {isDemoMode ? (
          <button
            type="button"
            onClick={onOpenDownloadModal}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-3.5 sm:px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_16px_-4px_rgba(37,99,235,0.45)] transition-all duration-150 hover:bg-blue-700 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <MonitorDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Descargar App</span>
          </button>
        ) : (
          <>
            {activeSection !== 'excel' && (
              <button
                type="button"
                onClick={onNavigateExcel}
                className="neu-control hidden lg:inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-900 hover:text-blue-700 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                <span>Pegar o escribir notas</span>
              </button>
            )}

            <button
              type="button"
              onClick={onExportCsv}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-3.5 sm:px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_16px_-4px_rgba(37,99,235,0.45)] transition-all duration-150 hover:bg-blue-700 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Descargar en Excel</span>
            </button>
          </>
        )}
      </div>
    </header>
  );
}
