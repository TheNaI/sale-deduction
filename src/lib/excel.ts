import * as XLSX from "xlsx";
import type { SheetInfo, OutstandingRecord } from "./types";

const COLUMN_ALIASES = {
  zpMasterCode: ["zp master code", "zpmaster code", "zp_master_code", "zpmastercode"],
  zpMasterName: ["zp master name", "zpmaster name", "zp_master_name", "zpmastername"],
  sr: ["sr", "sr 2"],
  outstanding: ["outstanding"],
} as const;

type ColumnKey = keyof typeof COLUMN_ALIASES;

const DISPLAY_NAMES: Record<ColumnKey, string> = {
  zpMasterCode: "ZP Master Code",
  zpMasterName: "ZP Master Name",
  sr: "SR",
  outstanding: "Outstanding",
};

function normalizeHeader(h: unknown): string {
  return String(h ?? "")
    .replace(/\n/g, " ")
    .trim()
    .toLowerCase();
}

function findColumnIndex(headers: string[], key: ColumnKey): number {
  const aliases = COLUMN_ALIASES[key] as readonly string[];
  return headers.findIndex((h) => aliases.includes(normalizeHeader(h)));
}

const MAX_SCAN_ROWS = 6;
const REQUIRED_KEYS: ColumnKey[] = ["zpMasterCode", "zpMasterName", "sr", "outstanding"];

function detectHeaderRowIndex(rawRows: unknown[][]): number {
  let bestRow = 0;
  let bestScore = -1;
  for (let i = 0; i < Math.min(MAX_SCAN_ROWS, rawRows.length); i++) {
    const row = (rawRows[i] ?? []) as unknown[];
    const headers = row.map((h) => normalizeHeader(h));
    const score = REQUIRED_KEYS.filter((key) => {
      const aliases = COLUMN_ALIASES[key] as readonly string[];
      return headers.some((h) => aliases.includes(h));
    }).length;
    if (score > bestScore) { bestScore = score; bestRow = i; }
    if (score === REQUIRED_KEYS.length) break;
  }
  return bestRow;
}

/** Read workbook — suppress harmless "Could not parse defined name" warnings from SheetJS */
function readWorkbook(file: ArrayBuffer): XLSX.WorkBook {
  const originalWarn = console.warn;
  const originalError = console.error;
  // Temporarily suppress SheetJS named-range parse warnings
  console.warn = (...args: unknown[]) => {
    if (typeof args[0] === "string" && args[0].includes("Could not parse defined name")) return;
    originalWarn(...args);
  };
  console.error = (...args: unknown[]) => {
    if (typeof args[0] === "string" && args[0].includes("Could not parse defined name")) return;
    originalError(...args);
  };
  try {
    return XLSX.read(new Uint8Array(file), { type: "array" });
  } finally {
    console.warn = originalWarn;
    console.error = originalError;
  }
}

export function analyzeWorkbook(file: ArrayBuffer): { sheetInfos: SheetInfo[] } {
  const workbook = readWorkbook(file);

  const sheetInfos: SheetInfo[] = workbook.SheetNames.map((name) => {
    const sheet = workbook.Sheets[name];
    const rawRows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: "" }) as unknown[][];
    const headerRowIdx = detectHeaderRowIndex(rawRows);
    const headerRow = (rawRows[headerRowIdx] ?? []) as unknown[];
    const headers = headerRow.map((h) => String(h ?? "").replace(/\n/g, " ").trim()).filter(Boolean);

    const dataRows = rawRows.slice(headerRowIdx + 1);
    const nonEmptyRows = dataRows.filter((row) =>
      row.some((cell) => cell !== "" && cell != null)
    );

    const missingColumns: string[] = [];
    for (const key of REQUIRED_KEYS) {
      if (findColumnIndex(headers, key) === -1) missingColumns.push(DISPLAY_NAMES[key]);
    }

    return {
      name,
      hasOutstanding: findColumnIndex(headers, "outstanding") !== -1,
      rowCount: nonEmptyRows.length,
      headers,
      missingColumns,
    };
  });

  return { sheetInfos };
}

export function extractRecords(
  file: ArrayBuffer,
  selectedSheetNames: string[]
): OutstandingRecord[] {
  const workbook = readWorkbook(file);
  const records: OutstandingRecord[] = [];

  for (const sheetName of selectedSheetNames) {
    const sheet = workbook.Sheets[sheetName];
    if (!sheet) continue;

    const rawRows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      defval: "",
    }) as unknown[][];

    const headerRowIdx = detectHeaderRowIndex(rawRows);
    const headerRow = (rawRows[headerRowIdx] ?? []) as unknown[];
    const headers = headerRow.map((h) => String(h ?? "").replace(/\n/g, " ").trim());

    const zpCodeIdx = findColumnIndex(headers, "zpMasterCode");
    const zpNameIdx = findColumnIndex(headers, "zpMasterName");
    const srIdx = findColumnIndex(headers, "sr");
    const outstandingIdx = findColumnIndex(headers, "outstanding");

    const dataRows = rawRows.slice(headerRowIdx + 1);

    for (const row of dataRows) {
      if (row.every((cell) => cell === "" || cell == null)) continue;

      const outstanding =
        parseFloat(String(row[outstandingIdx] ?? "0").replace(/,/g, "")) || 0;

      // Only include rows where outstanding > 1
      if (outstanding <= 1) continue;

      records.push({
        zpMasterCode: String(zpCodeIdx >= 0 ? (row[zpCodeIdx] ?? "") : "").trim(),
        zpMasterName: String(zpNameIdx >= 0 ? (row[zpNameIdx] ?? "") : "").trim(),
        sr: String(srIdx >= 0 ? (row[srIdx] ?? "") : "").trim(),
        outstanding,
        sheetName,
      });
    }
  }

  return records;
}

export function exportToExcel(records: OutstandingRecord[], filename = "outstanding_result.xlsx") {
  const rows = records.map((r) => ({
    "SR (รหัสพนักงาน)": r.sr,
    "ZP Master Code (รหัสร้านค้า)": r.zpMasterCode,
    "ZP Master Name (ชื่อร้านค้า)": r.zpMasterName,
    "Outstanding": r.outstanding,
    "Sheet": r.sheetName,
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Outstanding");
  XLSX.writeFile(wb, filename);
}
