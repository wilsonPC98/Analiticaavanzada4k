export type ModuleKey = string;

export interface ModuleDefinition {
  key: ModuleKey;
  label: string;
  shortLabel: string;
}

export const DEFAULT_MODULES: ModuleDefinition[] = [
  { key: 'm1', label: 'Módulo 1', shortLabel: 'M1' },
  { key: 'm2', label: 'Módulo 2', shortLabel: 'M2' },
  { key: 'm3', label: 'Módulo 3', shortLabel: 'M3' },
  { key: 'm4', label: 'Módulo 4', shortLabel: 'M4' },
  { key: 'm5', label: 'Módulo 5', shortLabel: 'M5' },
  { key: 'm6', label: 'Módulo 6', shortLabel: 'M6' },
];

export const MODULES: ModuleDefinition[] = DEFAULT_MODULES;
export const MAX_MODULES = 12;
export const PASSING_THRESHOLD = 80;

export function buildShortModuleLabel(label: string, fallbackIndex: number): string {
  const trimmed = label.trim();
  const modMatch = trimmed.match(/^m[oó]dulo\s*(\d+)$/i);
  if (modMatch) {
    return `M${modMatch[1]}`;
  }
  if (trimmed.length <= 6) {
    return trimmed || `M${fallbackIndex}`;
  }
  return trimmed.slice(0, 5).trim() + '.';
}

export function getNextModuleDefinition(existing: ModuleDefinition[]): ModuleDefinition {
  let maxNum = existing.length;
  existing.forEach((m) => {
    const match = m.key.match(/^m(\d+)$/);
    if (match) {
      maxNum = Math.max(maxNum, Number(match[1]));
    }
  });
  let nextNum = maxNum + 1;
  const usedKeys = new Set(existing.map((m) => m.key));
  while (usedKeys.has(`m${nextNum}`)) {
    nextNum += 1;
  }
  return {
    key: `m${nextNum}`,
    label: `Módulo ${nextNum}`,
    shortLabel: `M${nextNum}`,
  };
}

export function getSpreadsheetColLetter(index: number): string {
  let n = index;
  let result = '';
  while (n >= 0) {
    result = String.fromCharCode((n % 26) + 65) + result;
    n = Math.floor(n / 26) - 1;
  }
  return result;
}

const TOP_BADGE_PALETTE = [
  'bg-blue-600 text-white shadow-[0_4px_12px_-2px_rgba(37,99,235,0.45)]',
  'bg-emerald-700 text-white shadow-[0_4px_12px_-2px_rgba(4,120,87,0.4)]',
  'bg-amber-700 text-white shadow-[0_4px_12px_-2px_rgba(180,83,9,0.4)]',
  'bg-violet-700 text-white shadow-[0_4px_12px_-2px_rgba(109,40,217,0.4)]',
  'bg-teal-700 text-white shadow-[0_4px_12px_-2px_rgba(15,118,110,0.4)]',
  'bg-indigo-700 text-white shadow-[0_4px_12px_-2px_rgba(67,56,202,0.4)]',
  'bg-cyan-800 text-white shadow-[0_4px_12px_-2px_rgba(21,94,117,0.4)]',
  'bg-slate-800 text-white shadow-[0_4px_12px_-2px_rgba(30,41,59,0.35)]',
];

const TOP_TEXT_PALETTE = [
  'text-blue-700',
  'text-emerald-700',
  'text-amber-800',
  'text-violet-700',
  'text-teal-700',
  'text-indigo-700',
  'text-cyan-800',
  'text-slate-800',
];

export function getTopRankBadgeClass(rank: number): string {
  const idx = Math.max(0, rank - 1) % TOP_BADGE_PALETTE.length;
  return TOP_BADGE_PALETTE[idx];
}

export function getTopRankTextClass(rank: number): string {
  const idx = Math.max(0, rank - 1) % TOP_TEXT_PALETTE.length;
  return TOP_TEXT_PALETTE[idx];
}

export interface StudentRecord {
  id: string;
  nombre: string;
  apellido: string;
  grades: Record<ModuleKey, number>;
}

export interface EnrichedStudent extends StudentRecord {
  fullName: string;
  average: number;
  sum: number;
  failedModules: ModuleKey[];
  isFullyApproved: boolean;
  rank: number;
  isTopN: boolean;
  minGrade: number;
  maxGrade: number;
}

export interface ModuleSummary {
  key: ModuleKey;
  label: string;
  shortLabel: string;
  average: number;
  topNAverage: number;
  min: number;
  max: number;
  passedCount: number;
  failedCount: number;
  passRate: number;
  perfectCount: number;
}

export interface ExampleDataset {
  id: string;
  title: string;
  subtitle: string;
  highlight: string;
  students: StudentRecord[];
}

export const EXAMPLE_DATASETS: ExampleDataset[] = [
  {
    id: 'ejemplo-mixto',
    title: 'Ejemplo 1 · Grupo General',
    subtitle: '15 estudiantes de prueba con notas variadas',
    highlight: 'Incluye notas de 100 en verde, aprobados y 2 casos de apoyo en rojo',
    students: [
      { id: 'ej1-01', nombre: 'SOFIA VALENTINA', apellido: 'RAMIREZ MEDINA', grades: { m1: 98, m2: 99, m3: 100, m4: 97, m5: 100, m6: 96 } },
      { id: 'ej1-02', nombre: 'MATEO ALEJANDRO', apellido: 'CASTILLO ROJAS', grades: { m1: 96, m2: 97, m3: 100, m4: 98, m5: 95, m6: 94 } },
      { id: 'ej1-03', nombre: 'CAMILA ISABEL', apellido: 'HERRERA SANTOS', grades: { m1: 95, m2: 100, m3: 98, m4: 96, m5: 93, m6: 92 } },
      { id: 'ej1-04', nombre: 'SEBASTIAN', apellido: 'DIAZ MORALES', grades: { m1: 94, m2: 95, m3: 100, m4: 92, m5: 96, m6: 91 } },
      { id: 'ej1-05', nombre: 'LUCIA FERNANDA', apellido: 'MENDOZA VEGA', grades: { m1: 92, m2: 94, m3: 97, m4: 95, m5: 90, m6: 93 } },
      { id: 'ej1-06', nombre: 'GABRIEL ENRIQUE', apellido: 'TORRES NAVARRO', grades: { m1: 90, m2: 91, m3: 95, m4: 88, m5: 92, m6: 89 } },
      { id: 'ej1-07', nombre: 'VALERIA NICOL', apellido: 'CRUZ PAREDES', grades: { m1: 88, m2: 92, m3: 94, m4: 86, m5: 89, m6: 90 } },
      { id: 'ej1-08', nombre: 'DIEGO ANDRES', apellido: 'FLORES JIMENEZ', grades: { m1: 87, m2: 89, m3: 91, m4: 85, m5: 88, m6: 84 } },
      { id: 'ej1-09', nombre: 'MARIANA JOSE', apellido: 'ORTEGA SILVA', grades: { m1: 91, m2: 86, m3: 89, m4: 84, m5: 87, m6: 88 } },
      { id: 'ej1-10', nombre: 'NICOLAS DAVID', apellido: 'PERALTA GOMEZ', grades: { m1: 85, m2: 88, m3: 90, m4: 82, m5: 86, m6: 85 } },
      { id: 'ej1-11', nombre: 'PAULA ANDREA', apellido: 'REYES CABRERA', grades: { m1: 89, m2: 84, m3: 88, m4: 83, m5: 85, m6: 82 } },
      { id: 'ej1-12', nombre: 'DANIEL ESTEBAN', apellido: 'VARGAS LEON', grades: { m1: 84, m2: 85, m3: 86, m4: 81, m5: 83, m6: 87 } },
      { id: 'ej1-13', nombre: 'ELENA PATRICIA', apellido: 'ALVAREZ NUNEZ', grades: { m1: 82, m2: 83, m3: 85, m4: 80, m5: 84, m6: 81 } },
      { id: 'ej1-14', nombre: 'TOMAS EDUARDO', apellido: 'ROMERO BENITEZ', grades: { m1: 86, m2: 84, m3: 82, m4: 78, m5: 81, m6: 72 } },
      { id: 'ej1-15', nombre: 'DANIELA BEATRIZ', apellido: 'SALAZAR PINEDA', grades: { m1: 85, m2: 82, m3: 80, m4: 79, m5: 76, m6: 68 } },
    ],
  },
  {
    id: 'ejemplo-excelente',
    title: 'Ejemplo 2 · Grupo Avanzado',
    subtitle: '10 estudiantes de ejemplo con alto rendimiento',
    highlight: 'Todos aprobados y con varias calificaciones perfectas de 100',
    students: [
      { id: 'ej2-01', nombre: 'ADRIANA LUCIA', apellido: 'SANTANA CESPEDES', grades: { m1: 100, m2: 99, m3: 100, m4: 100, m5: 98, m6: 99 } },
      { id: 'ej2-02', nombre: 'JULIAN FELIPE', apellido: 'MONTES DE OCA', grades: { m1: 98, m2: 100, m3: 100, m4: 97, m5: 99, m6: 98 } },
      { id: 'ej2-03', nombre: 'CAROLINA', apellido: 'BERMUDEZ LUNA', grades: { m1: 97, m2: 98, m3: 100, m4: 99, m5: 96, m6: 97 } },
      { id: 'ej2-04', nombre: 'EMILIO JOSE', apellido: 'DELGADO RIOS', grades: { m1: 95, m2: 97, m3: 99, m4: 96, m5: 100, m6: 95 } },
      { id: 'ej2-05', nombre: 'NATALIA', apellido: 'QUINTERO ARIAS', grades: { m1: 96, m2: 95, m3: 98, m4: 97, m5: 95, m6: 94 } },
      { id: 'ej2-06', nombre: 'FERNANDO LUIS', apellido: 'SOSA CARDENAS', grades: { m1: 93, m2: 96, m3: 97, m4: 94, m5: 92, m6: 95 } },
      { id: 'ej2-07', nombre: 'ISABELLA', apellido: 'MOLINA GUZMAN', grades: { m1: 94, m2: 93, m3: 96, m4: 92, m5: 94, m6: 91 } },
      { id: 'ej2-08', nombre: 'HECTOR MANUEL', apellido: 'IBARRA PACHECO', grades: { m1: 91, m2: 94, m3: 95, m4: 90, m5: 93, m6: 92 } },
      { id: 'ej2-09', nombre: 'CLARA SOFIA', apellido: 'ZAMORA FUENTES', grades: { m1: 90, m2: 92, m3: 93, m4: 91, m5: 89, m6: 90 } },
      { id: 'ej2-10', nombre: 'RODRIGO', apellido: 'VALENCIA CORREA', grades: { m1: 89, m2: 91, m3: 92, m4: 88, m5: 90, m6: 89 } },
    ],
  },
  {
    id: 'ejemplo-refuerzo',
    title: 'Ejemplo 3 · Grupo con Refuerzo',
    subtitle: '12 estudiantes de ejemplo para practicar alertas',
    highlight: 'Muestra varios alumnos por debajo de 80 para revisar módulos difíciles',
    students: [
      { id: 'ej3-01', nombre: 'ANDREA', apellido: 'MORENO SOLIS', grades: { m1: 95, m2: 94, m3: 96, m4: 92, m5: 93, m6: 91 } },
      { id: 'ej3-02', nombre: 'CRISTIAN', apellido: 'PEÑA VALDEZ', grades: { m1: 91, m2: 92, m3: 94, m4: 89, m5: 90, m6: 88 } },
      { id: 'ej3-03', nombre: 'LAURA MARCELA', apellido: 'DURAN ACOSTA', grades: { m1: 88, m2: 90, m3: 91, m4: 87, m5: 88, m6: 85 } },
      { id: 'ej3-04', nombre: 'JOSE ANTONIO', apellido: 'RIVAS GALVEZ', grades: { m1: 86, m2: 88, m3: 89, m4: 84, m5: 85, m6: 83 } },
      { id: 'ej3-05', nombre: 'MARTA ELENA', apellido: 'AGUILAR PONCE', grades: { m1: 85, m2: 86, m3: 87, m4: 82, m5: 84, m6: 81 } },
      { id: 'ej3-06', nombre: 'OSCAR IVAN', apellido: 'CAMPOS SERRANO', grades: { m1: 83, m2: 85, m3: 86, m4: 81, m5: 82, m6: 80 } },
      { id: 'ej3-07', nombre: 'VERONICA', apellido: 'LOZANO FRANCO', grades: { m1: 84, m2: 82, m3: 85, m4: 80, m5: 79, m6: 74 } },
      { id: 'ej3-08', nombre: 'KEVIN RAFAEL', apellido: 'MIRANDA LUGO', grades: { m1: 82, m2: 84, m3: 83, m4: 75, m5: 81, m6: 71 } },
      { id: 'ej3-09', nombre: 'PATRICIA', apellido: 'ESPINOSA RUIZ', grades: { m1: 80, m2: 83, m3: 82, m4: 77, m5: 78, m6: 69 } },
      { id: 'ej3-10', nombre: 'BRAYAN', apellido: 'GUERRA VILLALOBOS', grades: { m1: 79, m2: 81, m3: 84, m4: 74, m5: 80, m6: 66 } },
      { id: 'ej3-11', nombre: 'SILVIA', apellido: 'CARDONA TAPIA', grades: { m1: 81, m2: 78, m3: 82, m4: 72, m5: 76, m6: 64 } },
      { id: 'ej3-12', nombre: 'LUIS FERNANDO', apellido: 'BARRIOS MENDEZ', grades: { m1: 76, m2: 79, m3: 81, m4: 68, m5: 75, m6: 60 } },
    ],
  },
];

export const INITIAL_STUDENTS: StudentRecord[] = EXAMPLE_DATASETS[0].students;

export function formatPersonName(nombre: string, apellido: string): string {
  const toTitle = (str: string) =>
    str
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => {
        if (['de', 'la', 'del', 'y'].includes(word)) return word;
        return word.charAt(0).toUpperCase() + word.slice(1);
      })
      .join(' ');
  const combined = `${toTitle(nombre)} ${toTitle(apellido)}`.trim();
  return combined || 'Estudiante sin nombre';
}

export function computeAnalytics(
  students: StudentRecord[],
  topCount = 5,
  modules: ModuleDefinition[] = DEFAULT_MODULES
) {
  const activeModules = modules.length > 0 ? modules : DEFAULT_MODULES;
  const effectiveTopCount =
    students.length === 0
      ? 0
      : Math.max(1, Math.min(students.length, Math.round(topCount || 5)));

  const computed = students.map((student) => {
    const values = activeModules.map((m) => student.grades[m.key] ?? 0);
    const sum = values.reduce((acc, val) => acc + val, 0);
    const average = sum / Math.max(1, activeModules.length);
    const failedModules = activeModules
      .filter((m) => (student.grades[m.key] ?? 0) < PASSING_THRESHOLD)
      .map((m) => m.key);
    return {
      ...student,
      fullName: formatPersonName(student.nombre, student.apellido),
      average,
      sum,
      failedModules,
      isFullyApproved: failedModules.length === 0,
      minGrade: values.length > 0 ? Math.min(...values) : 0,
      maxGrade: values.length > 0 ? Math.max(...values) : 0,
    };
  });

  // Sort by average descending, then minGrade descending, then apellido ascending for deterministic rank
  const rankedOrder = [...computed].sort((a, b) => {
    if (b.average !== a.average) return b.average - a.average;
    if (b.minGrade !== a.minGrade) return b.minGrade - a.minGrade;
    return a.apellido.localeCompare(b.apellido, 'es');
  });

  const rankMap = new Map<string, number>();
  rankedOrder.forEach((item, index) => {
    rankMap.set(item.id, index + 1);
  });

  const enriched: EnrichedStudent[] = computed.map((item) => {
    const rank = rankMap.get(item.id) ?? 999;
    return {
      ...item,
      rank,
      isTopN: rank <= effectiveTopCount,
    };
  });

  const topN = rankedOrder.slice(0, effectiveTopCount).map((item, idx) => ({
    ...item,
    rank: idx + 1,
    isTopN: true,
  }));

  const cohortAverage =
    enriched.reduce((acc, s) => acc + s.average, 0) / Math.max(1, enriched.length);
  const topNAverage =
    topN.reduce((acc, s) => acc + s.average, 0) / Math.max(1, topN.length);
  const fullyApprovedCount = enriched.filter((s) => s.isFullyApproved).length;
  const alertStudentsCount = enriched.length - fullyApprovedCount;
  const passRate = (fullyApprovedCount / Math.max(1, enriched.length)) * 100;

  const moduleSummaries: ModuleSummary[] = activeModules.map((mod) => {
    const grades = enriched.map((s) => s.grades[mod.key] ?? 0);
    const avg = grades.reduce((a, b) => a + b, 0) / Math.max(1, grades.length);
    const topNAvg =
      topN.reduce((a, s) => a + (s.grades[mod.key] ?? 0), 0) / Math.max(1, topN.length);
    const passedCount = grades.filter((g) => g >= PASSING_THRESHOLD).length;
    const failedCount = grades.length - passedCount;
    const perfectCount = grades.filter((g) => g === 100).length;
    return {
      key: mod.key,
      label: mod.label,
      shortLabel: mod.shortLabel,
      average: avg,
      topNAverage: topNAvg,
      min: grades.length > 0 ? Math.min(...grades) : 0,
      max: grades.length > 0 ? Math.max(...grades) : 0,
      passedCount,
      failedCount,
      passRate: (passedCount / Math.max(1, grades.length)) * 100,
      perfectCount,
    };
  });

  const sortedModules = [...moduleSummaries].sort((a, b) => b.average - a.average);
  const bestModule = sortedModules[0];
  const lowestModule = sortedModules[sortedModules.length - 1];

  return {
    enriched,
    topN,
    effectiveTopCount,
    cohortAverage,
    topNAverage,
    fullyApprovedCount,
    alertStudentsCount,
    passRate,
    moduleSummaries,
    bestModule,
    lowestModule,
  };
}

export function clampGrade(val: number): number {
  if (Number.isNaN(val)) return 0;
  return Math.max(0, Math.min(100, Math.round(val)));
}

export function createEmptyStudent(
  index: number,
  modules: ModuleDefinition[] = DEFAULT_MODULES
): StudentRecord {
  const grades: Record<string, number> = {};
  modules.forEach((m) => {
    grades[m.key] = 0;
  });
  return {
    id: `est-${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${index}`,
    nombre: '',
    apellido: '',
    grades,
  };
}

export function parseExcelText(
  rawText: string,
  modules: ModuleDefinition[] = DEFAULT_MODULES
): StudentRecord[] {
  const activeModules = modules.length > 0 ? modules : DEFAULT_MODULES;
  const lines = rawText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];

  const parsed: StudentRecord[] = [];
  let hasRankPrefixColumn = false;

  lines.forEach((line, idx) => {
    // Detect separator: tab (Excel/Sheets), semicolon, or comma
    const separator = line.includes('\t')
      ? '\t'
      : line.includes(';')
      ? ';'
      : ',';
    const cells = line.split(separator).map((c) => c.trim().replace(/^"|"$/g, ''));

    if (cells.length < 2) return;

    // Detect and skip header row (e.g. "Nombre | Apellido | Módulo 1 ..." or exported CSV "Lugar | Nombre | Apellido(s)...")
    const firstLower = cells[0].toLowerCase();
    const secondLower = (cells[1] ?? '').toLowerCase();
    const thirdLower = (cells[2] ?? '').toLowerCase();
    const isHeaderRow =
      idx === 0 &&
      (firstLower.includes('lugar') ||
        firstLower === '#' ||
        firstLower.includes('nombre') ||
        firstLower.includes('estudiante') ||
        firstLower.includes('alumno') ||
        secondLower.includes('nombre') ||
        secondLower.includes('apellido') ||
        thirdLower.includes('apellido') ||
        cells.some((c) => c.toLowerCase().includes('módulo') || c.toLowerCase().includes('modulo')));

    if (isHeaderRow) {
      if (
        (firstLower.includes('lugar') || firstLower === '#' || firstLower === 'no' || firstLower === 'no.') &&
        secondLower.includes('nombre')
      ) {
        hasRankPrefixColumn = true;
      }
      return;
    }

    const parseNum = (str: string | undefined): number => {
      if (!str) return 0;
      const cleaned = str.replace(',', '.').replace(/[^0-9.-]/g, '');
      const num = Number(cleaned);
      return Number.isNaN(num) ? 0 : clampGrade(num);
    };

    const isNumericCell = (str: string | undefined): boolean => {
      if (!str) return false;
      const cleaned = str.trim().replace(',', '.');
      return cleaned !== '' && !Number.isNaN(Number(cleaned));
    };

    // Strip leading rank/index column if header had Lugar/# or row starts with integer rank followed by non-numeric name
    let effectiveCells = cells;
    if (
      hasRankPrefixColumn ||
      (cells.length >= activeModules.length + 3 &&
        /^[#]?\d{1,4}$/.test(cells[0]) &&
        !isNumericCell(cells[1]) &&
        !isNumericCell(cells[2]))
    ) {
      effectiveCells = cells.slice(1);
    }

    let nombre = effectiveCells[0] || '';
    let apellido = '';
    let gradeStartIndex = 2;

    // Support paste without separate apellido column: "Full Name | M1 | M2 | ..."
    if (effectiveCells.length >= activeModules.length + 1 && isNumericCell(effectiveCells[1])) {
      const parts = nombre.split(/\s+/);
      if (parts.length > 1) {
        const splitIdx = Math.ceil(parts.length / 2);
        nombre = parts.slice(0, splitIdx).join(' ');
        apellido = parts.slice(splitIdx).join(' ');
      }
      gradeStartIndex = 1;
    } else {
      apellido = effectiveCells[1] || '';
      gradeStartIndex = 2;
    }

    if (!nombre && !apellido) return;

    const grades: Record<string, number> = {};
    activeModules.forEach((mod, modIdx) => {
      grades[mod.key] = parseNum(effectiveCells[gradeStartIndex + modIdx]);
    });

    parsed.push({
      id: `est-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      nombre,
      apellido,
      grades,
    });
  });

  return parsed;
}

export function exportStudentsToCsv(
  students: EnrichedStudent[],
  filename = 'calificaciones_modulos.csv',
  modules: ModuleDefinition[] = DEFAULT_MODULES
) {
  const activeModules = modules.length > 0 ? modules : DEFAULT_MODULES;
  const headers = [
    'Lugar',
    'Nombre',
    'Apellido(s)',
    ...activeModules.map((m) => m.label),
    'Promedio Final',
    'Resultado (pasa con 80)',
  ];

  const escapeCsv = (value: string | number) => {
    const str = String(value);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = students.map((s) => [
    s.rank,
    s.nombre,
    s.apellido,
    ...activeModules.map((m) => s.grades[m.key] ?? 0),
    s.average.toFixed(2),
    s.isFullyApproved
      ? 'Aprobó todo'
      : `Necesita apoyo (${s.failedModules.length} ${s.failedModules.length === 1 ? 'nota' : 'notas'} < 80)`,
  ]);

  const csvContent =
    '\uFEFF' + [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
