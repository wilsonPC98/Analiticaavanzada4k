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
} from 'lucide-react';
import {
  MODULES,
  ModuleKey,
  PASSING_THRESHOLD,
  StudentRecord,
  clampGrade,
  createEmptyStudent,
  parseExcelText,
} from '../data/students';
import { TourTargetId } from './GuidedTour';

interface ExcelSheetViewProps {
  students: StudentRecord[];
  isDemoMode?: boolean;
  activeTourTarget?: TourTargetId | null;
  onReplaceAllStudents: (next: StudentRecord[], message?: string) => void;
  onAppendStudents: (added: StudentRecord[]) => void;
  onGoToInicio: () => void;
  onRequestAppDownload: () => void;
  onNotify?: (message: string) => void;
}

type SheetColumnKey = 'nombre' | 'apellido' | ModuleKey;

const SHEET_COLUMNS: { key: SheetColumnKey; label: string; letter: string; isNumeric: boolean }[] = [
  { key: 'nombre', label: 'Nombre', letter: 'A', isNumeric: false },
  { key: 'apellido', label: 'Apellido(s)', letter: 'B', isNumeric: false },
  { key: 'm1', label: 'Módulo 1', letter: 'C', isNumeric: true },
  { key: 'm2', label: 'Módulo 2', letter: 'D', isNumeric: true },
  { key: 'm3', label: 'Módulo 3', letter: 'E', isNumeric: true },
  { key: 'm4', label: 'Módulo 4', letter: 'F', isNumeric: true },
  { key: 'm5', label: 'Módulo 5', letter: 'G', isNumeric: true },
  { key: 'm6', label: 'Módulo 6', letter: 'H', isNumeric: true },
];

export function ExcelSheetView({
  students,
  isDemoMode = true,
  activeTourTarget = null,
  onReplaceAllStudents,
  onAppendStudents,
  onGoToInicio,
  onRequestAppDownload,
  onNotify,
}: ExcelSheetViewProps) {
  const [pasteBoxOpen, setPasteBoxOpen] = useState(false);
  const [rawPasteText, setRawPasteText] = useState('');
  const [pasteMode, setPasteMode] = useState<'replace' | 'append'>('replace');
  const [confirmClear, setConfirmClear] = useState(false);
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
    if (!pendingFocusStudentId) return;
    const el = nameInputRefs.current[pendingFocusStudentId];
    if (el) {
      el.focus();
      setPendingFocusStudentId(null);
    }
  }, [students, pendingFocusStudentId]);

  const previewParsed = rawPasteText.trim() ? parseExcelText(rawPasteText) : [];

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
        updated.push(createEmptyStudent(updated.length + 1));
      }

      const cells = line.split('\t');
      const current = {
        ...updated[targetRow],
        grades: { ...updated[targetRow].grades },
      };

      cells.forEach((cellVal, cOffset) => {
        const colIdx = startColIndex + cOffset;
        const colDef = SHEET_COLUMNS[colIdx];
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
    const newRow = createEmptyStudent(students.length + 1);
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
      const parsed = parseExcelText(content);
      if (parsed.length > 0) {
        setEditingNumeric(null);
        onReplaceAllStudents(
          parsed,
          `Archivo importado: ${parsed.length} estudiantes analizados`
        );
      } else if (onNotify) {
        onNotify(
          'No se encontraron filas válidas en el archivo. Usa columnas: Nombre, Apellido y M1 a M6.'
        );
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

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

        {/* Cuadro para pegar toda la lista de golpe */}
        {pasteBoxOpen && (
          <div className="pt-4 border-t border-slate-200/70 space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs font-medium text-slate-800">
                Pega aquí las filas que copiaste de Excel (en este orden: <span className="font-mono-tabular font-semibold">Nombre · Apellido · M1 · M2 · M3 · M4 · M5 · M6</span>):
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
              placeholder={'SOFIA VALENTINA\tRAMIREZ MEDINA\t98\t99\t100\t97\t100\t96\nMATEO ALEJANDRO\tCASTILLO ROJAS\t96\t97\t100\t98\t95\t94'}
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
                {SHEET_COLUMNS.map((col) => (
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
                  <span className="text-slate-600 font-mono-tabular mr-1.5">I</span>
                  <span className="text-slate-950">Promedio</span>
                </th>
                <th className="w-12 py-2.5 px-2 text-center" aria-label="Acciones">
                  
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 text-xs">
              {students.length === 0 && !isDemoMode && (
                <tr>
                  <td colSpan={SHEET_COLUMNS.length + 3} className="py-12 px-6 text-center">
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
                const sum = MODULES.reduce((acc, m) => acc + student.grades[m.key], 0);
                const avg = sum / MODULES.length;

                return (
                  <tr key={student.id} className="hover:bg-white/55 transition-colors">
                    <td className="py-1.5 px-2 text-center font-mono-tabular font-semibold text-slate-700 border-r border-slate-200/70 bg-slate-50/70">
                      {rowIdx + 1}
                    </td>

                    {SHEET_COLUMNS.map((col, colIdx) => {
                      const rawVal =
                        col.key === 'nombre'
                          ? student.nombre
                          : col.key === 'apellido'
                          ? student.apellido
                          : student.grades[col.key];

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
