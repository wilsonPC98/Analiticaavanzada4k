import { useState, useRef, useEffect, ClipboardEvent, ChangeEvent } from 'react';
import {
  Plus,
  Trash2,
  ClipboardPaste,
  Upload,
  ArrowRight,
  Eraser,
  MonitorDown,
  Lock,
  Layers,
  X,
  RotateCcw,
} from 'lucide-react';
import {
  DEFAULT_MODULES,
  MAX_MODULES,
  ModuleDefinition,
  ModuleKey,
  PASSING_THRESHOLD,
  StudentRecord,
  clampGrade,
  createEmptyStudent,
  getSpreadsheetColLetter,
  parseExcelText,
} from '../data/students';
import { TourTargetId } from './GuidedTour';

interface ExcelSheetViewProps {
  students: StudentRecord[];
  modules?: ModuleDefinition[];
  isDemoMode?: boolean;
  activeTourTarget?: TourTargetId | null;
  onReplaceAllStudents: (next: StudentRecord[], message?: string) => void;
  onAppendStudents: (added: StudentRecord[]) => void;
  onAddModule?: () => void;
  onRemoveModule?: (key: ModuleKey) => void;
  onRenameModule?: (key: ModuleKey, label: string) => void;
  onResetModules?: () => void;
  onGoToInicio: () => void;
  onRequestAppDownload: () => void;
  onNotify?: (message: string) => void;
}

type SheetColumnKey = 'nombre' | 'apellido' | ModuleKey;

export function ExcelSheetView({
  students,
  modules = DEFAULT_MODULES,
  isDemoMode = true,
  activeTourTarget = null,
  onReplaceAllStudents,
  onAppendStudents,
  onAddModule,
  onRemoveModule,
  onRenameModule,
  onResetModules,
  onGoToInicio,
  onRequestAppDownload,
  onNotify,
}: ExcelSheetViewProps) {
  const activeModules = modules.length > 0 ? modules : DEFAULT_MODULES;
  const sheetColumns: { key: SheetColumnKey; label: string; letter: string; isNumeric: boolean }[] = [
    { key: 'nombre', label: 'Nombre', letter: 'A', isNumeric: false },
    { key: 'apellido', label: 'Apellido(s)', letter: 'B', isNumeric: false },
    ...activeModules.map((mod, idx) => ({
      key: mod.key as SheetColumnKey,
      label: mod.label,
      letter: getSpreadsheetColLetter(idx + 2),
      isNumeric: true,
    })),
  ];
  const avgColLetter = getSpreadsheetColLetter(activeModules.length + 2);

  const [pasteBoxOpen, setPasteBoxOpen] = useState(false);
  const [rawPasteText, setRawPasteText] = useState('');
  const [pasteMode, setPasteMode] = useState<'replace' | 'append'>('replace');
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmRemoveModKey, setConfirmRemoveModKey] = useState<ModuleKey | null>(null);
  const [editingNumeric, setEditingNumeric] = useState<{
    rowIndex: number;
    colKey: SheetColumnKey;
    raw: string;
  } | null>(null);
  const [pendingFocusStudentId, setPendingFocusStudentId] = useState<string | null>(null);
  const nameInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    if (!confirmClear) return;
    const timer = window.setTimeout(() => setConfirmClear(false), 4500);
    return () => window.clearTimeout(timer);
  }, [confirmClear]);

  useEffect(() => {
    if (!confirmRemoveModKey) return;
    const timer = window.setTimeout(() => setConfirmRemoveModKey(null), 4000);
    return () => window.clearTimeout(timer);
  }, [confirmRemoveModKey]);

  useEffect(() => {
    if (!pendingFocusStudentId) return;
    const el = nameInputRefs.current[pendingFocusStudentId];
    if (el) {
      el.focus();
      setPendingFocusStudentId(null);
    }
  }, [students, pendingFocusStudentId]);

  const previewParsed = rawPasteText.trim() ? parseExcelText(rawPasteText, activeModules) : [];

  const handleCellChange = (
    rowIndex: number,
    colKey: SheetColumnKey,
    value: string
  ) => {
    if (isDemoMode) {
      onRequestAppDownload();
      return;
    }

    if (colKey === 'nombre' || colKey === 'apellido') {
      const next = students.map((student, idx) => {
        if (idx !== rowIndex) return student;
        return colKey === 'nombre'
          ? { ...student, nombre: value }
          : { ...student, apellido: value };
      });
      onReplaceAllStudents(next);
      return;
    }

    setEditingNumeric({ rowIndex, colKey, raw: value });
    if (value.trim() === '') return;

    const parsedNum = Number(value);
    if (Number.isNaN(parsedNum)) return;
    const numVal = clampGrade(parsedNum);
    const next = students.map((student, idx) => {
      if (idx !== rowIndex) return student;
      return {
        ...student,
        grades: {
          ...student.grades,
          [colKey]: numVal,
        },
      };
    });
    onReplaceAllStudents(next);
  };

  const handleNumericBlur = (rowIndex: number, colKey: ModuleKey) => {
    if (
      editingNumeric &&
      editingNumeric.rowIndex === rowIndex &&
      editingNumeric.colKey === colKey
    ) {
      const trimmed = editingNumeric.raw.trim();
      const finalVal = trimmed === '' ? 0 : clampGrade(Number(trimmed));
      const next = students.map((student, idx) =>
        idx === rowIndex
          ? {
              ...student,
              grades: { ...student.grades, [colKey]: finalVal },
            }
          : student
      );
      onReplaceAllStudents(next);
      setEditingNumeric(null);
    }
  };

  // Pegado directo estilo Excel dentro de cualquier celda de la cuadrícula
  const handleCellPaste = (
    e: ClipboardEvent<HTMLInputElement>,
    startRow: number,
    startColIndex: number
  ) => {
    const text = e.clipboardData.getData('text/plain');
    if (!text.includes('\t') && !text.includes('\n')) {
      return; // Pegado simple de una sola celda: dejar comportamiento normal
    }

    e.preventDefault();
    setEditingNumeric(null);
    const lines = text
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .split('\n')
      .filter((l) => l.length > 0);

    if (lines.length === 0) return;

    const updated = [...students];

    lines.forEach((line, rOffset) => {
      const targetRow = startRow + rOffset;
      while (updated.length <= targetRow) {
        updated.push(createEmptyStudent(updated.length + 1, activeModules));
      }

      const cells = line.split('\t');
      const current = {
        ...updated[targetRow],
        grades: { ...updated[targetRow].grades },
      };

      cells.forEach((cellVal, cOffset) => {
        const colIdx = startColIndex + cOffset;
        const colDef = sheetColumns[colIdx];
        if (!colDef) return;
        const trimmed = cellVal.trim();
        if (colDef.key === 'nombre') {
          current.nombre = trimmed;
        } else if (colDef.key === 'apellido') {
          current.apellido = trimmed;
        } else {
          const cleaned = trimmed.replace(',', '.').replace(/[^0-9.-]/g, '');
          current.grades[colDef.key] = cleaned === '' ? 0 : clampGrade(Number(cleaned));
        }
      });

      updated[targetRow] = current;
    });

    onReplaceAllStudents(
      updated,
      `Pegado tipo Excel aplicado (${lines.length} ${lines.length === 1 ? 'fila' : 'filas'})`
    );
  };

  const handleAddRow = () => {
    const newRow = createEmptyStudent(students.length + 1, activeModules);
    setPendingFocusStudentId(newRow.id);
    onReplaceAllStudents([...students, newRow], 'Nueva fila agregada');
  };

  const handleDeleteRow = (rowIndex: number) => {
    setEditingNumeric(null);
    const next = students.filter((_, idx) => idx !== rowIndex);
    onReplaceAllStudents(next, 'Fila eliminada');
  };

  const handleClearSheet = () => {
    if (students.length === 0) return;
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    setConfirmClear(false);
    setEditingNumeric(null);
    onReplaceAllStudents(
      [],
      'Lista vaciada. Pega tus datos desde Excel o agrega tu primer estudiante.'
    );
  };

  const handleApplyPasteBox = () => {
    if (previewParsed.length === 0) return;
    setEditingNumeric(null);
    if (pasteMode === 'replace') {
      onReplaceAllStudents(
        previewParsed,
        `${previewParsed.length} estudiantes cargados y analizados`
      );
    } else {
      onAppendStudents(previewParsed);
    }
    setRawPasteText('');
    setPasteBoxOpen(false);
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseExcelText(content, activeModules);
      if (parsed.length > 0) {
        setEditingNumeric(null);
        onReplaceAllStudents(
          parsed,
          `Archivo importado: ${parsed.length} estudiantes analizados`
        );
      } else if (onNotify) {
        onNotify(
          `No se encontraron filas válidas en el archivo. Usa columnas: Nombre, Apellido y ${activeModules.map((m) => m.shortLabel).join(', ')}.`
        );
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const handleTryRemoveModule = (modKey: ModuleKey) => {
    if (isDemoMode) {
      onRequestAppDownload();
      return;
    }
    if (activeModules.length <= 1) {
      onNotify?.('Debe quedar al menos 1 módulo activo para calcular notas.');
      return;
    }
    const hasGradesInModule = students.some((s) => (s.grades[modKey] ?? 0) > 0);
    if (hasGradesInModule && confirmRemoveModKey !== modKey) {
      setConfirmRemoveModKey(modKey);
      return;
    }
    setConfirmRemoveModKey(null);
    onRemoveModule?.(modKey);
  };

  const isModulesCustomized =
    activeModules.length !== DEFAULT_MODULES.length ||
    activeModules.some(
      (m, i) =>
        m.key !== DEFAULT_MODULES[i]?.key || m.label !== DEFAULT_MODULES[i]?.label
    );

  return (
    <section data-tour-target="excel-grid" className="space-y-5">
      {/* Encabezado y botones sencillos tipo Excel */}
      <div className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4 min-w-0 overflow-hidden">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-950">
              {isDemoMode
                ? 'Vista previa: Hoja tipo Excel (Solo en la App)'
                : 'Escribir o Pegar Notas (como en Excel)'}
            </h1>
            <p className="mt-1 text-sm text-slate-700">
              {isDemoMode
                ? 'En esta página web solo puedes ver cómo luce la hoja con datos de ejemplo. Descarga la App en tu PC o celular para escribir o pegar tus listas reales desde Excel y guardar tu curso.'
                : (
                  <>
                    Copia las filas de tu hoja de Excel y pégalas directamente (<kbd className="font-mono-tabular text-xs font-semibold text-slate-900 bg-white/90 px-1.5 py-0.5 rounded border border-slate-300">Ctrl+V</kbd>) en cualquier cuadro de abajo, o escribe a mano cada nota. Todo se calcula solo.
                  </>
                )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 self-start lg:self-auto">
            {isDemoMode && (
              <button
                type="button"
                onClick={onRequestAppDownload}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_6px_16px_-4px_rgba(37,99,235,0.45)] transition-all duration-150 hover:bg-blue-700 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                <MonitorDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Descargar App para usar Excel</span>
              </button>
            )}

            <button
              type="button"
              onClick={onGoToInicio}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 ${
                isDemoMode
                  ? 'neu-control text-slate-900 hover:text-blue-700'
                  : 'bg-blue-600 text-white shadow-[0_6px_16px_-4px_rgba(37,99,235,0.45)] hover:bg-blue-700'
              }`}
            >
              <span>Ver resultados en Inicio</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Acciones de la hoja */}
        {isDemoMode ? (
          <div className="pt-3 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-blue-50/75 border border-blue-200/70 px-4 py-3 text-xs text-slate-800">
            <span className="inline-flex items-center gap-2 font-medium">
              <Lock className="h-3.5 w-3.5 text-blue-700 shrink-0" aria-hidden="true" />
              <span>
                Modo Demostración Web: la edición, pegado desde Excel y carga de archivos se desbloquean al instalar la aplicación en tu PC o móvil.
              </span>
            </span>
          </div>
        ) : (
          <div className="pt-3 border-t border-slate-200/70 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setPasteBoxOpen((prev) => !prev)}
              className={`neu-control inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                pasteBoxOpen ? 'text-blue-700' : 'text-slate-900'
              }`}
            >
              <ClipboardPaste className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
              <span>{pasteBoxOpen ? 'Cerrar cuadro de pegado' : 'Pegar lista completa desde Excel'}</span>
            </button>

            <button
              type="button"
              onClick={handleAddRow}
              className="neu-control inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              <span>Agregar estudiante</span>
            </button>

            <label className="neu-control inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-900 whitespace-nowrap shrink-0 cursor-pointer">
              <Upload className="h-3.5 w-3.5 text-slate-700" aria-hidden="true" />
              <span>Subir archivo de Excel (CSV)</span>
              <input
                type="file"
                accept=".csv,.tsv,.txt"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>

            {students.length > 0 && (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleClearSheet}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    confirmClear
                      ? 'bg-rose-600 text-white hover:bg-rose-700'
                      : 'neu-control text-slate-800 hover:text-rose-800'
                  }`}
                >
                  <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{confirmClear ? '¿Confirmar borrar todo?' : 'Borrar todo'}</span>
                </button>
                {confirmClear && (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="neu-control rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-700 hover:text-slate-950 cursor-pointer"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Gestión de Módulos del curso (agregar, renombrar o quitar) */}
        <div className="pt-3 border-t border-slate-200/70 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
              <Layers className="h-3.5 w-3.5 text-blue-700 shrink-0" aria-hidden="true" />
              <span>
                Módulos del curso ({activeModules.length} {activeModules.length === 1 ? 'activo' : 'activos'})
              </span>
              <span className="text-[11px] font-normal text-slate-600 hidden sm:inline">
                {isDemoMode
                  ? '· En la App puedes agregar, renombrar o quitar módulos'
                  : '· Toca un nombre para editarlo o quita/agrega módulos según tu clase'}
              </span>
            </div>

            {!isDemoMode && (
              <div className="flex items-center gap-2">
                {isModulesCustomized && onResetModules && (
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmRemoveModKey(null);
                      onResetModules();
                    }}
                    className="neu-control inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:text-blue-700 cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>Volver a 6 módulos</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={activeModules.length >= MAX_MODULES}
                  onClick={() => {
                    setConfirmRemoveModKey(null);
                    onAddModule?.();
                  }}
                  className="neu-control inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Agregar módulo</span>
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeModules.map((mod) => {
              const isConfirmingRemove = confirmRemoveModKey === mod.key;
              return (
                <div
                  key={mod.key}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs transition-colors ${
                    isConfirmingRemove
                      ? 'bg-rose-50 border border-rose-300'
                      : 'neu-inset'
                  }`}
                >
                  <span className="font-mono-tabular text-[11px] font-bold text-blue-700">
                    {mod.shortLabel}
                  </span>

                  {isDemoMode ? (
                    <span className="font-semibold text-slate-900">{mod.label}</span>
                  ) : (
                    <>
                      <input
                        type="text"
                        value={mod.label}
                        maxLength={24}
                        aria-label={`Nombre de ${mod.label}`}
                        onChange={(e) => onRenameModule?.(mod.key, e.target.value)}
                        onBlur={(e) => {
                          if (!e.target.value.trim()) {
                            onRenameModule?.(mod.key, mod.shortLabel);
                          }
                        }}
                        className="w-24 bg-transparent text-xs font-semibold text-slate-950 focus:bg-white focus:px-1.5 focus:rounded-md focus:outline-2 focus:outline-blue-600"
                      />
                      {activeModules.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleTryRemoveModule(mod.key)}
                          title={
                            isConfirmingRemove
                              ? 'Clic de nuevo para confirmar quitar módulo'
                              : `Quitar ${mod.label}`
                          }
                          aria-label={
                            isConfirmingRemove
                              ? `Confirmar quitar ${mod.label}`
                              : `Quitar ${mod.label}`
                          }
                          className={`inline-flex items-center justify-center rounded-lg px-1.5 py-0.5 text-[11px] font-bold transition-colors cursor-pointer ${
                            isConfirmingRemove
                              ? 'bg-rose-600 text-white hover:bg-rose-700'
                              : 'text-slate-600 hover:bg-rose-100 hover:text-rose-800'
                          }`}
                        >
                          {isConfirmingRemove ? '¿Quitar?' : <X className="h-3.5 w-3.5" aria-hidden="true" />}
                        </button>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Cuadro para pegar toda la lista de golpe */}
        {pasteBoxOpen && (
          <div className="pt-4 border-t border-slate-200/70 space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs font-medium text-slate-800">
                Pega aquí las filas que copiaste de Excel (en este orden:{' '}
                <span className="font-mono-tabular font-semibold">
                  Nombre · Apellido · {activeModules.map((m) => m.shortLabel).join(' · ')}
                </span>
                ):
              </p>

              <div className="neu-inset inline-flex items-center rounded-xl p-1 self-start">
                <button
                  type="button"
                  onClick={() => setPasteMode('replace')}
                  className={`rounded-lg px-3 py-1 text-xs font-medium cursor-pointer ${
                    pasteMode === 'replace' ? 'bg-white text-slate-950 shadow-sm font-semibold' : 'text-slate-700'
                  }`}
                >
                  Cambiar toda la lista
                </button>
                <button
                  type="button"
                  onClick={() => setPasteMode('append')}
                  className={`rounded-lg px-3 py-1 text-xs font-medium cursor-pointer ${
                    pasteMode === 'append' ? 'bg-white text-slate-950 shadow-sm font-semibold' : 'text-slate-700'
                  }`}
                >
                  Sumar al final
                </button>
              </div>
            </div>

            <textarea
              rows={5}
              value={rawPasteText}
              onChange={(e) => setRawPasteText(e.target.value)}
              placeholder={`SOFIA VALENTINA\tRAMIREZ MEDINA\t${activeModules.map(() => '95').join('\t')}\nMATEO ALEJANDRO\tCASTILLO ROJAS\t${activeModules.map(() => '90').join('\t')}`}
              className="neu-inset w-full rounded-2xl p-3.5 font-mono-tabular text-xs text-slate-950 placeholder:text-slate-600 focus:outline-2 focus:outline-blue-600"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-medium text-slate-700 font-mono-tabular">
                {previewParsed.length > 0
                  ? `${previewParsed.length} ${previewParsed.length === 1 ? 'estudiante listo' : 'estudiantes listos'} para guardar`
                  : 'Pega tus filas arriba para ver cuántos estudiantes se detectan...'}
              </span>
              <button
                type="button"
                disabled={previewParsed.length === 0}
                onClick={handleApplyPasteBox}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                Guardar y calcular ({previewParsed.length})
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Cuadrícula interactiva estilo Excel */}
      <div className="glass-panel rounded-3xl min-w-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-300/70 bg-slate-100/90 text-[11px] font-semibold text-slate-800">
                <th className="w-12 py-2.5 px-3 text-center border-r border-slate-200/80 font-mono-tabular">
                  #
                </th>
                {sheetColumns.map((col) => (
                  <th
                    key={col.key}
                    className={`py-2.5 px-3 border-r border-slate-200/80 whitespace-nowrap ${
                      col.isNumeric ? 'text-right w-24' : 'min-w-[155px]'
                    }`}
                  >
                    <span className="text-slate-600 font-mono-tabular mr-1.5">
                      {col.letter}
                    </span>
                    <span className="text-slate-950">{col.label}</span>
                  </th>
                ))}
                <th className="w-24 py-2.5 px-3 text-right border-r border-slate-200/80 whitespace-nowrap">
                  <span className="text-slate-600 font-mono-tabular mr-1.5">{avgColLetter}</span>
                  <span className="text-slate-950">Promedio</span>
                </th>
                <th className="w-12 py-2.5 px-2 text-center" aria-label="Acciones">
                  
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 text-xs">
              {students.length === 0 && !isDemoMode && (
                <tr>
                  <td colSpan={sheetColumns.length + 3} className="py-12 px-6 text-center">
                    <div className="max-w-md mx-auto space-y-3">
                      <p className="font-display text-base font-bold text-slate-950">
                        Tu hoja está vacía y lista para tu clase
                      </p>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        Pega tu lista completa copiada desde Excel o agrega el primer estudiante para comenzar a calcular automáticamente.
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() => setPasteBoxOpen(true)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                        >
                          <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Pegar lista desde Excel</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleAddRow}
                          className="neu-control inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-slate-900 hover:text-blue-700 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                          <span>Agregar primera fila</span>
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
              {students.map((student, rowIdx) => {
                const sum = activeModules.reduce((acc, m) => acc + (student.grades[m.key] ?? 0), 0);
                const avg = sum / Math.max(1, activeModules.length);

                return (
                  <tr key={student.id} className="hover:bg-white/55 transition-colors">
                    <td className="py-1.5 px-2 text-center font-mono-tabular font-semibold text-slate-700 border-r border-slate-200/70 bg-slate-50/70">
                      {rowIdx + 1}
                    </td>

                    {sheetColumns.map((col, colIdx) => {
                      const rawVal =
                        col.key === 'nombre'
                          ? student.nombre
                          : col.key === 'apellido'
                          ? student.apellido
                          : student.grades[col.key] ?? 0;

                      let numericStyle = 'text-slate-950 font-semibold';
                      if (col.isNumeric && typeof rawVal === 'number') {
                        if (rawVal < PASSING_THRESHOLD) {
                          numericStyle = 'bg-rose-100/85 text-rose-800 font-bold';
                        } else if (rawVal === 100) {
                          numericStyle = 'bg-emerald-100/75 text-emerald-800 font-bold';
                        } else {
                          numericStyle = 'text-slate-950 font-semibold';
                        }
                      }

                      return (
                        <td
                          key={col.key}
                          className={`p-0 border-r border-slate-200/70 ${
                            col.isNumeric ? numericStyle : ''
                          }`}
                        >
                          <input
                            ref={
                              col.key === 'nombre'
                                ? (el) => {
                                    nameInputRefs.current[student.id] = el;
                                  }
                                : undefined
                            }
                            type={col.isNumeric ? 'number' : 'text'}
                            min={col.isNumeric ? 0 : undefined}
                            max={col.isNumeric ? 100 : undefined}
                            value={
                              col.isNumeric &&
                              editingNumeric?.rowIndex === rowIdx &&
                              editingNumeric?.colKey === col.key
                                ? editingNumeric.raw
                                : rawVal
                            }
                            readOnly={isDemoMode}
                            placeholder={col.isNumeric ? '0' : col.label}
                            aria-label={`${col.label} fila ${rowIdx + 1}`}
                            onClick={isDemoMode ? onRequestAppDownload : undefined}
                            onFocus={(e) => {
                              if (!isDemoMode && col.isNumeric) {
                                e.currentTarget.select();
                                setEditingNumeric({
                                  rowIndex: rowIdx,
                                  colKey: col.key,
                                  raw: String(rawVal),
                                });
                              }
                            }}
                            onBlur={() => {
                              if (col.isNumeric) {
                                handleNumericBlur(rowIdx, col.key as ModuleKey);
                              }
                            }}
                            onChange={(e) => handleCellChange(rowIdx, col.key, e.target.value)}
                            onPaste={(e) => {
                              if (isDemoMode) {
                                e.preventDefault();
                                onRequestAppDownload();
                                return;
                              }
                              handleCellPaste(e, rowIdx, colIdx);
                            }}
                            className={`w-full bg-transparent px-3 py-2 placeholder:text-slate-500 focus:bg-white focus:outline-2 focus:outline-blue-600 focus:outline-offset-[-2px] ${
                              isDemoMode ? 'cursor-pointer' : ''
                            } ${
                              col.isNumeric
                                ? 'text-right font-mono-tabular'
                                : 'text-left text-slate-950 font-medium'
                            }`}
                          />
                        </td>
                      );
                    })}

                    <td className="py-2 px-3 text-right font-mono-tabular font-bold text-slate-950 border-r border-slate-200/70 bg-slate-50/60">
                      {avg.toFixed(2)}
                    </td>

                    <td className="py-1.5 px-2 text-center">
                      <button
                        type="button"
                        onClick={() =>
                          isDemoMode ? onRequestAppDownload() : handleDeleteRow(rowIdx)
                        }
                        aria-label={
                          isDemoMode
                            ? 'Descarga la App para modificar filas'
                            : `Eliminar fila ${rowIdx + 1}`
                        }
                        title={
                          isDemoMode
                            ? 'Disponible al descargar la App'
                            : 'Eliminar fila'
                        }
                        className="rounded-lg p-1.5 text-slate-600 hover:text-rose-800 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 border-t border-slate-200/70 bg-white/65 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-700">
          <span>
            {isDemoMode
              ? 'Vista previa de demostración: descarga la App para pegar tus listas desde Excel con Ctrl+V.'
              : (
                <>
                  Tip: Selecciona un bloque de celdas en Excel y presiona <strong className="text-slate-950">Ctrl+V</strong> en la primera celda donde quieras pegarlo.
                </>
              )}
          </span>
          {isDemoMode ? (
            <button
              type="button"
              onClick={onRequestAppDownload}
              className="font-semibold text-blue-700 hover:underline cursor-pointer"
            >
              Descargar App →
            </button>
          ) : (
            <button
              type="button"
              onClick={handleAddRow}
              className="font-semibold text-blue-700 hover:underline cursor-pointer"
            >
              + Insertar nueva fila
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
