import {
  LayoutDashboard,
  Table2,
  FileSpreadsheet,
  Download,
  PanelLeftClose,
  Compass,
  MonitorDown,
} from 'lucide-react';

export type DashboardSection = 'inicio' | 'lista' | 'excel';

interface SidebarProps {
  activeSection: DashboardSection;
  studentCount: number;
  alertCount: number;
  isOpen: boolean;
  isDemoMode?: boolean;
  onClose: () => void;
  onSelectSection: (section: DashboardSection) => void;
  onExportCsv: () => void;
  onStartTour: () => void;
  onOpenDownloadModal: () => void;
}

export function Sidebar({
  activeSection,
  studentCount,
  alertCount,
  isOpen,
  isDemoMode = true,
  onClose,
  onSelectSection,
  onExportCsv,
  onStartTour,
  onOpenDownloadModal,
}: SidebarProps) {
  if (!isOpen) return null;

  const navItems: {
    id: DashboardSection;
    label: string;
    description: string;
    icon: typeof LayoutDashboard;
  }[] = [
    {
      id: 'inicio',
      label: 'Inicio',
      description: 'Resumen, mejores notas y gráficos',
      icon: LayoutDashboard,
    },
    {
      id: 'lista',
      label: 'Lista de Estudiantes',
      description: isDemoMode
        ? 'Explorar notas del ejemplo'
        : 'Ver notas y buscar alumnos',
      icon: Table2,
    },
    {
      id: 'excel',
      label: 'Escribir o Pegar Notas',
      description: isDemoMode
        ? 'Vista previa (editable en App)'
        : 'Agregar datos como en Excel',
      icon: FileSpreadsheet,
    },
  ];

  return (
    <>
      {/* Fondo suave solo en pantallas pequeñas para evitar que el menú aplaste el contenido */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 z-30 bg-slate-900/25 backdrop-blur-[2px] md:hidden"
      />

      <aside className="fixed inset-y-3 left-3 z-40 w-[272px] md:static md:inset-auto md:z-auto md:w-64 lg:w-[272px] shrink-0">
        <div className="glass-panel sticky top-4 h-full md:h-[calc(100vh-2rem)] rounded-3xl overflow-y-auto overflow-x-hidden flex flex-col justify-between p-4">
          <div className="space-y-6">
            {/* Marca principal + botón pequeño para ocultar barra lateral */}
            <div className="flex items-center justify-between gap-2 px-1">
              <button
                type="button"
                onClick={() => onSelectSection('inicio')}
                className="text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 rounded-md min-w-0"
              >
                <span className="font-display block text-base font-bold tracking-tight text-slate-950 whitespace-nowrap">
                  Analítica Avanzada
                </span>
              </button>

              <button
                type="button"
                onClick={onClose}
                title="Ocultar menú lateral"
                aria-label="Ocultar menú lateral"
                className="neu-control flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-slate-700 hover:text-slate-950 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Navegación principal */}
            <nav aria-label="Menú principal" className="space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectSection(item.id)}
                    className={`w-full flex items-center gap-2.5 rounded-2xl px-2.5 py-2.5 text-left transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 ${
                      isActive
                        ? 'neu-raised text-slate-950'
                        : 'text-slate-700 hover:bg-white/65 hover:text-slate-950'
                    }`}
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors ${
                        isActive
                          ? 'bg-blue-600 text-white shadow-[0_4px_12px_-2px_rgba(37,99,235,0.45)]'
                          : 'neu-inset text-slate-700'
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block font-display text-[13px] font-semibold leading-tight text-slate-950">
                        {item.label}
                      </span>
                      <span className="block text-[11px] text-slate-600 truncate mt-0.5">
                        {item.description}
                      </span>
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Pie del sidebar con resumen simple */}
          <div className="space-y-2.5 pt-5 border-t border-slate-200/70">
            <div className="px-1 pb-1 space-y-1.5 text-xs text-slate-700 font-mono-tabular">
              {isDemoMode && (
                <div className="text-[11px] font-sans font-semibold text-blue-700 pb-0.5">
                  Modo Demostración · Solo ejemplos
                </div>
              )}
              <div className="flex items-center justify-between gap-2">
                <span>Total de alumnos</span>
                <strong className="text-slate-950">{studentCount}</strong>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span>Con nota menor a 80</span>
                <strong className={alertCount > 0 ? 'text-rose-800' : 'text-emerald-800'}>
                  {alertCount}
                </strong>
              </div>
            </div>

            <button
              type="button"
              onClick={onStartTour}
              className="neu-control w-full inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Guía paso a paso</span>
            </button>

            {isDemoMode ? (
              <button
                type="button"
                onClick={onOpenDownloadModal}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_6px_16px_-4px_rgba(37,99,235,0.45)] transition-all duration-150 hover:bg-blue-700 active:scale-[0.98] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <MonitorDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Descargar App para PC</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onExportCsv}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_6px_16px_-4px_rgba(37,99,235,0.45)] transition-all duration-150 hover:bg-blue-700 active:scale-[0.98] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Descargar en Excel</span>
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
