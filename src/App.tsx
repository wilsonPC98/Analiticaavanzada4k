import { useState, useMemo, useEffect } from 'react';
import { ArrowLeft, Compass, X, MonitorDown } from 'lucide-react';
import { Sidebar, DashboardSection } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { KpiSection } from './components/KpiSection';
import { KpiDetailModal, KpiModalPayload } from './components/KpiDetailModal';
import {
  GradesTable,
  SortDirection,
  SortField,
  StatusFilter,
} from './components/GradesTable';
import { ExcelSheetView } from './components/ExcelSheetView';
import { ExternalDownloadPage } from './components/ExternalDownloadPage';
import { OfflineIndicator } from './components/OfflineIndicator';
import { GuidedTour, getTourSteps, TourTargetId } from './components/GuidedTour';
import {
  DownloadAppModal,
  DownloadModalReason,
} from './components/DownloadAppModal';
import { WelcomeGlassModal } from './components/WelcomeGlassModal';
import { usePWAInstall } from './hooks/usePWAInstall';
import {
  DEFAULT_MODULES,
  EXAMPLE_DATASETS,
  ExampleDataset,
  MAX_MODULES,
  ModuleDefinition,
  ModuleKey,
  StudentRecord,
  buildShortModuleLabel,
  computeAnalytics,
  exportStudentsToCsv,
  getNextModuleDefinition,
} from './data/students';

const STORAGE_KEY = 'analitica_avanzada_students_app_v1';
const MODULES_STORAGE_KEY = 'analitica_avanzada_modules_app_v1';
const GUIDE_DISMISSED_KEY = 'analitica_avanzada_guide_dismissed_v1';
const WELCOME_SEEN_SESSION_KEY = 'analitica_avanzada_welcome_seen_v1';

function loadGuideDismissed(): boolean {
  try {
    return localStorage.getItem(GUIDE_DISMISSED_KEY) === '1';
  } catch {
    return false;
  }
}

function loadWelcomePending(isDemoMode: boolean): boolean {
  if (!isDemoMode) return false;
  try {
    return sessionStorage.getItem(WELCOME_SEEN_SESSION_KEY) !== '1';
  } catch {
    return true;
  }
}

function loadInitialModules(isDemoMode: boolean): ModuleDefinition[] {
  if (isDemoMode) return DEFAULT_MODULES;
  try {
    const raw = localStorage.getItem(MODULES_STORAGE_KEY);
    if (!raw) return DEFAULT_MODULES;
    const parsed = JSON.parse(raw) as ModuleDefinition[];
    if (
      !Array.isArray(parsed) ||
      parsed.length === 0 ||
      !parsed.every((m) => typeof m?.key === 'string' && typeof m?.label === 'string')
    ) {
      return DEFAULT_MODULES;
    }
    return parsed.slice(0, MAX_MODULES);
  } catch {
    return DEFAULT_MODULES;
  }
}

function loadInitialStudents(isDemoMode: boolean): StudentRecord[] {
  if (isDemoMode) return EXAMPLE_DATASETS[0].students;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StudentRecord[];
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

function shouldShowExternalLanding(isStandaloneApp: boolean): boolean {
  // En la web (no instalada como app), la portada principal es siempre la página web con bienvenida y descarga
  return !isStandaloneApp;
}

export default function App() {
  const { isInstalled } = usePWAInstall();
  const isStandaloneInitial =
    typeof window !== 'undefined' &&
    (window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true);
  const isDemoMode = !isInstalled;

  const [modules, setModules] = useState<ModuleDefinition[]>(() =>
    loadInitialModules(!isStandaloneInitial)
  );
  const [students, setStudents] = useState<StudentRecord[]>(() =>
    loadInitialStudents(!isStandaloneInitial)
  );
  const [activeExampleId, setActiveExampleId] = useState<string>(
    EXAMPLE_DATASETS[0].id
  );
  const [isExternalLanding, setIsExternalLanding] = useState<boolean>(() =>
    shouldShowExternalLanding(isStandaloneInitial)
  );
  const [welcomeModalOpen, setWelcomeModalOpen] = useState<boolean>(() =>
    loadWelcomePending(!isStandaloneInitial)
  );
  const [activeSection, setActiveSection] = useState<DashboardSection>('inicio');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [topCount, setTopCount] = useState<number>(5);
  const [activeKpiModal, setActiveKpiModal] = useState<KpiModalPayload | null>(null);
  const [downloadModalReason, setDownloadModalReason] =
    useState<DownloadModalReason | null>(null);

  const [tableFilter, setTableFilter] = useState<StatusFilter>('all');
  const [sortField, setSortField] = useState<SortField>('rank');
  const [sortDir, setSortDir] = useState<SortDirection>('asc');
  const [detailedContextLabel, setDetailedContextLabel] = useState<string>(
    'Lista completa de estudiantes'
  );
  const [selectedStudentId, setSelectedStudentId] = useState<string>(() =>
    isStandaloneInitial
      ? loadInitialStudents(false)[0]?.id ?? ''
      : EXAMPLE_DATASETS[0].students[0].id
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [tourOpen, setTourOpen] = useState<boolean>(false);
  const [tourStepIndex, setTourStepIndex] = useState<number>(0);
  const [helperBannerDismissed, setHelperBannerDismissed] = useState<boolean>(
    loadGuideDismissed
  );

  const activeModules = isDemoMode ? DEFAULT_MODULES : modules;
  const activeTourSteps = getTourSteps(isDemoMode, students.length > 0);
  const activeTourTarget: TourTargetId | null = tourOpen
    ? activeTourSteps[Math.max(0, Math.min(activeTourSteps.length - 1, tourStepIndex))].id
    : null;

  const analytics = useMemo(
    () => computeAnalytics(students, topCount, activeModules),
    [students, topCount, activeModules]
  );

  const hasModifications = useMemo(() => {
    if (isDemoMode) return false;
    return students.length > 0;
  }, [students, isDemoMode]);

  useEffect(() => {
    if (isDemoMode) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [students, isDemoMode]);

  useEffect(() => {
    if (isDemoMode) return;
    try {
      localStorage.setItem(MODULES_STORAGE_KEY, JSON.stringify(modules));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [modules, isDemoMode]);

  // Si está en app instalada, abrir el panel vacío o con lo que el docente ya haya guardado (libre de ejemplos)
  useEffect(() => {
    if (!isDemoMode) {
      setIsExternalLanding(false);
      setWelcomeModalOpen(false);
      setModules(loadInitialModules(false));
      const saved = loadInitialStudents(false);
      setStudents(saved);
      setSelectedStudentId(saved[0]?.id ?? '');
    }
  }, [isDemoMode]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    const handleHashChange = () => {
      if (isDemoMode) {
        setIsExternalLanding(true);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [isDemoMode]);

  const markWelcomeSeen = () => {
    setWelcomeModalOpen(false);
    try {
      sessionStorage.setItem(WELCOME_SEEN_SESSION_KEY, '1');
    } catch {
      // Ignore sessionStorage errors
    }
  };

  const handleOpenInFullList = (payload: KpiModalPayload) => {
    setTableFilter(payload.targetFilter);
    setSortField(payload.targetSortField);
    setSortDir(payload.targetSortDir);
    setDetailedContextLabel(payload.title);
    setActiveKpiModal(null);
    setActiveSection('lista');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSection = (section: DashboardSection) => {
    setActiveSection(section);
    if (section === 'lista') {
      setDetailedContextLabel('Lista completa de estudiantes');
    }
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setSidebarOpen(false);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartTour = () => {
    markWelcomeSeen();
    setActiveKpiModal(null);
    if (isDemoMode) {
      setActiveExampleId(EXAMPLE_DATASETS[0].id);
      setStudents(EXAMPLE_DATASETS[0].students);
      setSelectedStudentId(EXAMPLE_DATASETS[0].students[0].id);
      setTopCount(5);
      setIsExternalLanding(false);
    }
    const stepsForMode = getTourSteps(isDemoMode, isDemoMode ? true : students.length > 0);
    setTourStepIndex(0);
    setTourOpen(true);
    setActiveSection(stepsForMode[0].section);
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setSidebarOpen(false);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTourStepChange = (nextIndex: number) => {
    const stepsForMode = getTourSteps(isDemoMode, isDemoMode ? true : students.length > 0);
    const clamped = Math.max(0, Math.min(stepsForMode.length - 1, nextIndex));
    const step = stepsForMode[clamped];
    setActiveKpiModal(null);
    setTourStepIndex(clamped);
    setActiveSection(step.section);
  };

  const handleDismissHelperBanner = () => {
    setHelperBannerDismissed(true);
    try {
      localStorage.setItem(GUIDE_DISMISSED_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  };

  const handleCloseTour = (completed?: boolean) => {
    setTourOpen(false);
    if (completed) {
      handleDismissHelperBanner();
    }
    if (isDemoMode) {
      // Al terminar o salir de la guía en la web, devolver al usuario a la página web principal
      setIsExternalLanding(true);
      setActiveSection('inicio');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (completed) {
        setToastMessage('¡Guía completada! Ya puedes descargar la app o explorar la página web.');
      }
    } else if (completed) {
      setToastMessage('Guía completada. Puedes abrirla de nuevo cuando quieras desde «Guía».');
    }
  };

  const handleSelectExampleInDashboard = (dataset: ExampleDataset) => {
    setActiveExampleId(dataset.id);
    setStudents(dataset.students);
    setSelectedStudentId(dataset.students[0].id);
    setTopCount(Math.min(5, dataset.students.length));
    setTableFilter('all');
    setSortField('rank');
    setSortDir('asc');
    setDetailedContextLabel(dataset.title);
    setToastMessage(`Mostrando: ${dataset.title}`);
  };

  const handleUpdateGrade = (
    studentId: string,
    moduleKey: ModuleKey,
    newValue: number
  ) => {
    setStudents((prev) =>
      prev.map((student) =>
        student.id === studentId
          ? {
              ...student,
              grades: {
                ...student.grades,
                [moduleKey]: newValue,
              },
            }
          : student
      )
    );
    setToastMessage('Calificación actualizada y análisis recalculado');
  };

  const handleReplaceAllStudents = (next: StudentRecord[], message?: string) => {
    setStudents(next);
    if (next.length > 0) {
      if (!next.some((s) => s.id === selectedStudentId)) {
        setSelectedStudentId(next[0].id);
      }
    } else {
      setSelectedStudentId('');
    }
    if (message) {
      setToastMessage(message);
    }
  };

  const handleAppendStudents = (added: StudentRecord[]) => {
    setStudents((prev) => {
      const cleanedPrev = prev.filter(
        (s) => s.nombre.trim() !== '' || s.apellido.trim() !== ''
      );
      return [...cleanedPrev, ...added];
    });
    if (!selectedStudentId && added.length > 0) {
      setSelectedStudentId(added[0].id);
    }
    setToastMessage(`${added.length} estudiantes agregados y analizados`);
  };

  const handleResetToSample = () => {
    setStudents([]);
    setSelectedStudentId('');
    setTopCount(5);
    setTableFilter('all');
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setToastMessage('Lista vaciada. Ya puedes cargar nuevos estudiantes.');
  };

  const exitExternalLanding = (section: DashboardSection) => {
    setIsExternalLanding(false);
    setActiveSection(section);
    try {
      window.history.replaceState({}, '', '/');
    } catch {
      // Ignore history errors
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openExternalLanding = () => {
    if (!isDemoMode) return;
    setIsExternalLanding(true);
    try {
      window.history.replaceState({}, '', '/');
    } catch {
      // Ignore history errors
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadExample = (dataset: ExampleDataset, goToSection: 'inicio' | 'lista') => {
    if (!isDemoMode) {
      exitExternalLanding(goToSection);
      return;
    }
    markWelcomeSeen();
    setActiveExampleId(dataset.id);
    setStudents(dataset.students);
    setSelectedStudentId(dataset.students[0].id);
    setTopCount(Math.min(5, dataset.students.length));
    setTableFilter('all');
    setSortField('rank');
    setSortDir('asc');
    setDetailedContextLabel(dataset.title);
    exitExternalLanding(goToSection);
    setToastMessage(`Cargado: ${dataset.title}`);
  };

  const handleCopyInviteLink = async () => {
    const inviteUrl = window.location.origin;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setToastMessage('Enlace de la página web copiado');
    } catch {
      try {
        const input = document.createElement('input');
        input.value = inviteUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        setToastMessage('Enlace de la página web copiado');
      } catch {
        openExternalLanding();
      }
    }
  };

  const handleAddModule = () => {
    if (isDemoMode) {
      setDownloadModalReason('demo-limit');
      return;
    }
    if (modules.length >= MAX_MODULES) {
      setToastMessage(`Puedes tener hasta ${MAX_MODULES} módulos activos a la vez.`);
      return;
    }
    const nextMod = getNextModuleDefinition(modules);
    setModules((prev) => [...prev, nextMod]);
    setStudents((prev) =>
      prev.map((s) => ({
        ...s,
        grades: {
          ...s.grades,
          [nextMod.key]: s.grades[nextMod.key] ?? 0,
        },
      }))
    );
    setToastMessage(`${nextMod.label} agregado. Ya puedes anotar o pegar sus notas.`);
  };

  const handleRemoveModule = (moduleKey: ModuleKey) => {
    if (isDemoMode) {
      setDownloadModalReason('demo-limit');
      return;
    }
    if (modules.length <= 1) {
      setToastMessage('Debe quedar al menos 1 módulo activo.');
      return;
    }
    const target = modules.find((m) => m.key === moduleKey);
    setModules((prev) => prev.filter((m) => m.key !== moduleKey));
    if (sortField === moduleKey) {
      setSortField('rank');
      setSortDir('asc');
    }
    if (activeKpiModal?.focusModule === moduleKey) {
      setActiveKpiModal(null);
    }
    setToastMessage(`${target?.label ?? 'Módulo'} quitado y promedios recalculados.`);
  };

  const handleRenameModule = (moduleKey: ModuleKey, newLabel: string) => {
    if (isDemoMode) return;
    setModules((prev) =>
      prev.map((m, idx) =>
        m.key === moduleKey
          ? {
              ...m,
              label: newLabel,
              shortLabel: buildShortModuleLabel(newLabel, idx + 1),
            }
          : m
      )
    );
  };

  const handleResetModules = () => {
    if (isDemoMode) return;
    setModules(DEFAULT_MODULES);
    setSortField('rank');
    setSortDir('asc');
    setToastMessage('Módulos restablecidos a los 6 originales (M1 al M6).');
  };

  const handleExportCsv = () => {
    if (analytics.enriched.length === 0) {
      setToastMessage('Todavía no hay estudiantes anotados para descargar.');
      return;
    }
    const ordered = [...analytics.enriched].sort((a, b) => a.rank - b.rank);
    exportStudentsToCsv(ordered, 'analitica_avanzada_notas.csv', activeModules);
    setToastMessage('Archivo listo para abrir en Excel');
  };

  if (isExternalLanding) {
    return (
      <>
        <ExternalDownloadPage
          onEnterWithExample={handleLoadExample}
          onStartTour={handleStartTour}
          onOpenInstallInfo={() => setDownloadModalReason('install')}
        />
        <WelcomeGlassModal
          isOpen={welcomeModalOpen}
          onStartTour={handleStartTour}
          onExploreWeb={markWelcomeSeen}
        />
        <DownloadAppModal
          reason={downloadModalReason}
          onClose={() => setDownloadModalReason(null)}
          onOpenExternalPage={() => setDownloadModalReason(null)}
        />
        <OfflineIndicator />
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="glass-panel fixed bottom-5 right-5 z-40 rounded-2xl px-4 py-3 text-xs font-semibold text-slate-900 shadow-lg"
          >
            {toastMessage}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen mx-auto max-w-[1520px] p-4 sm:p-5 flex gap-5">
      <Sidebar
        activeSection={activeSection}
        studentCount={analytics.enriched.length}
        alertCount={analytics.alertStudentsCount}
        isOpen={sidebarOpen}
        isDemoMode={isDemoMode}
        onClose={() => setSidebarOpen(false)}
        onSelectSection={handleSelectSection}
        onExportCsv={handleExportCsv}
        onStartTour={handleStartTour}
        onOpenDownloadModal={() => setDownloadModalReason('install')}
      />

      <div className="flex-1 min-w-0 flex flex-col gap-6">
        <TopBar
          activeSection={activeSection}
          sidebarOpen={sidebarOpen}
          highlighted={activeTourTarget === 'top-actions'}
          isDemoMode={isDemoMode}
          onOpenSidebar={() => setSidebarOpen(true)}
          onNavigateExcel={() => handleSelectSection('excel')}
          onCopyInviteLink={handleCopyInviteLink}
          onExportCsv={handleExportCsv}
          onStartTour={handleStartTour}
          onOpenDownloadModal={() => setDownloadModalReason('install')}
          onBackToWebLanding={openExternalLanding}
        />

        <main className="flex-1 space-y-6 min-w-0">
          {isDemoMode && (
            <div className="glass-panel rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 min-w-0 overflow-hidden">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="text-xs font-bold text-blue-700 whitespace-nowrap">
                  Modo Demostración (Solo ejemplos):
                </span>
                <div
                  role="group"
                  aria-label="Cambiar ejemplo mostrado"
                  className="neu-inset inline-flex flex-wrap items-center rounded-xl p-1 gap-0.5"
                >
                  {EXAMPLE_DATASETS.map((ds, idx) => {
                    const active = activeExampleId === ds.id;
                    return (
                      <button
                        key={ds.id}
                        type="button"
                        onClick={() => handleSelectExampleInDashboard(ds)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap cursor-pointer transition-all ${
                          active
                            ? 'bg-white text-slate-950 shadow-sm font-semibold'
                            : 'text-slate-700 hover:text-slate-950'
                        }`}
                      >
                        Ejemplo {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDownloadModalReason('install')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap cursor-pointer"
              >
                <MonitorDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>¿Lista para trabajar con tus alumnos? Descarga la App</span>
              </button>
            </div>
          )}

          {activeSection === 'inicio' && !helperBannerDismissed && !tourOpen && (
            <div className="glass-panel rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 min-w-0 overflow-hidden">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="neu-inset flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-blue-700">
                  <Compass className="h-4 w-4" aria-hidden="true" />
                </div>
                <p className="text-xs sm:text-sm text-slate-800 leading-snug">
                  {isDemoMode ? (
                    <>
                      <strong className="text-slate-950">¿Primera vez usando la plataforma?</strong>{' '}
                      Recorre todas las funciones en 7 pasos sencillos y al finalizar descarga la aplicación en tu equipo.
                    </>
                  ) : (
                    <>
                      <strong className="text-slate-950">Tu espacio está listo para tu clase.</strong>{' '}
                      Carga tus notas desde Excel en «Escribir o Pegar Notas» o abre la guía rápida cuando quieras.
                    </>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleStartTour}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-[0_6px_16px_-4px_rgba(37,99,235,0.45)] hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Iniciar guía rápida</span>
                </button>
                <button
                  type="button"
                  onClick={handleDismissHelperBanner}
                  aria-label="Ocultar aviso de guía"
                  title="Ocultar"
                  className="neu-control flex h-8 w-8 items-center justify-center rounded-xl text-slate-700 hover:text-slate-950 cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {activeSection === 'inicio' && (
            <KpiSection
              topN={analytics.topN}
              topCount={analytics.effectiveTopCount || topCount}
              allStudents={analytics.enriched}
              modules={activeModules}
              topNAverage={analytics.topNAverage}
              cohortAverage={analytics.cohortAverage}
              totalStudents={analytics.enriched.length}
              fullyApprovedCount={analytics.fullyApprovedCount}
              alertStudentsCount={analytics.alertStudentsCount}
              passRate={analytics.passRate}
              moduleSummaries={analytics.moduleSummaries}
              bestModule={analytics.bestModule}
              lowestModule={analytics.lowestModule}
              selectedStudentId={selectedStudentId}
              activeTourTarget={activeTourTarget}
              onChangeTopCount={setTopCount}
              onSelectStudent={setSelectedStudentId}
              onOpenKpiModal={setActiveKpiModal}
              onNavigateExcel={() => handleSelectSection('excel')}
            />
          )}

          {activeSection === 'lista' && (
            <div className="space-y-5">
              <div className="glass-panel rounded-2xl px-4 py-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between min-w-0 overflow-hidden">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => handleSelectSection('inicio')}
                    className="neu-control inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-900 hover:text-blue-700 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Volver al Inicio</span>
                  </button>
                  <span className="text-xs text-slate-700 truncate">
                    Viendo: <strong className="text-slate-950">{detailedContextLabel}</strong>
                  </span>
                </div>

                <span className="text-xs font-medium text-slate-700 font-mono-tabular whitespace-nowrap">
                  Top {analytics.effectiveTopCount}: <strong className="text-slate-950">{analytics.topNAverage.toFixed(2)}</strong> · Grupo: <strong className="text-slate-950">{analytics.cohortAverage.toFixed(2)}</strong>
                </span>
              </div>

              <GradesTable
                students={analytics.enriched}
                modules={activeModules}
                topCount={analytics.effectiveTopCount || topCount}
                selectedStudentId={selectedStudentId}
                filter={tableFilter}
                sortField={sortField}
                sortDir={sortDir}
                hasModifications={hasModifications}
                isDemoMode={isDemoMode}
                activeTourTarget={activeTourTarget}
                onFilterChange={setTableFilter}
                onSortChange={(field, dir) => {
                  setSortField(field);
                  setSortDir(dir);
                }}
                onSelectStudent={setSelectedStudentId}
                onUpdateGrade={handleUpdateGrade}
                onResetGrades={handleResetToSample}
                onNavigateExcel={() => handleSelectSection('excel')}
                onRequestAppDownload={() => setDownloadModalReason('demo-limit')}
              />
            </div>
          )}

          {activeSection === 'excel' && (
            <ExcelSheetView
              students={students}
              modules={activeModules}
              isDemoMode={isDemoMode}
              activeTourTarget={activeTourTarget}
              onReplaceAllStudents={handleReplaceAllStudents}
              onAppendStudents={handleAppendStudents}
              onAddModule={handleAddModule}
              onRemoveModule={handleRemoveModule}
              onRenameModule={handleRenameModule}
              onResetModules={handleResetModules}
              onGoToInicio={() => handleSelectSection('inicio')}
              onRequestAppDownload={() => setDownloadModalReason('demo-limit')}
              onNotify={setToastMessage}
            />
          )}
        </main>

        <footer className="py-4 border-t border-slate-200/70 flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between text-xs font-medium text-slate-700">
          <span>
            <strong className="text-slate-950">Wilpuc Tech</strong> — Innovación y herramientas digitales a tu alcance ·{' '}
            <a
              href="mailto:negociosapk01@gmail.com"
              className="font-semibold text-blue-700 hover:underline"
            >
              negociosapk01@gmail.com
            </a>
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <span>Verde: 100 · Negro: 80 a 99 · Rojo: menos de 80</span>
            <button
              type="button"
              onClick={handleStartTour}
              className="font-semibold text-blue-700 hover:underline cursor-pointer"
            >
              Guía de uso
            </button>
            {isDemoMode && (
              <button
                type="button"
                onClick={openExternalLanding}
                className="font-semibold text-blue-700 hover:underline cursor-pointer"
              >
                Volver a la página principal
              </button>
            )}
          </div>
        </footer>
      </div>

      <KpiDetailModal
        payload={activeKpiModal}
        modules={activeModules}
        topCount={analytics.effectiveTopCount || topCount}
        onClose={() => setActiveKpiModal(null)}
        onOpenInFullList={handleOpenInFullList}
      />

      <GuidedTour
        isOpen={tourOpen}
        stepIndex={tourStepIndex}
        isDemoMode={isDemoMode}
        hasStudents={students.length > 0}
        onChangeStep={handleTourStepChange}
        onClose={handleCloseTour}
      />

      <DownloadAppModal
        reason={downloadModalReason}
        onClose={() => setDownloadModalReason(null)}
        onOpenExternalPage={() => {
          setDownloadModalReason(null);
          openExternalLanding();
        }}
      />

      <OfflineIndicator />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className={`glass-panel fixed bottom-5 z-40 rounded-2xl px-4 py-3 text-xs font-semibold text-slate-900 shadow-lg ${
            tourOpen ? 'left-5' : 'right-5'
          }`}
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
