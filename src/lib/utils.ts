import type { OutstandingRecord, FilterState } from "./types";

/** Format number with comma separator and 2 decimal places */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("th-TH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/** Format file size in human-readable form */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Apply filters to records */
export function applyFilters(
  records: OutstandingRecord[],
  filters: FilterState
): OutstandingRecord[] {
  return records.filter((r) => {
    if (filters.srCodes.length > 0 && !filters.srCodes.includes(r.sr)) return false;
    if (filters.zpMasterCodes.length > 0 && !filters.zpMasterCodes.includes(r.zpMasterCode)) return false;
    if (filters.sheetNames.length > 0 && !filters.sheetNames.includes(r.sheetName)) return false;
    return true;
  });
}

/** Get unique sorted values for a string field */
export function getUniqueValues(
  records: OutstandingRecord[],
  field: keyof Pick<OutstandingRecord, "sr" | "zpMasterCode" | "sheetName">
): string[] {
  return [...new Set(records.map((r) => r[field]).filter(Boolean))].sort();
}

/** Sum outstanding for a set of records */
export function sumOutstanding(records: OutstandingRecord[]): number {
  return records.reduce((acc, r) => acc + r.outstanding, 0);
}
