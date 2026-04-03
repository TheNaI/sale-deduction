// Core types for the Sale Rep Outstanding Tracker

export interface SheetInfo {
  name: string;
  hasOutstanding: boolean;
  rowCount: number; // data rows (excluding header at row 4)
  headers: string[];
  missingColumns: string[];
}

export interface OutstandingRecord {
  zpMasterCode: string; // ZP Master Code — รหัสร้านค้า
  zpMasterName: string; // ZP Master Name — ชื่อร้านค้า
  sr: string; // SR — รหัสพนักงาน
  outstanding: number; // Outstanding — ยอดรวม
  sheetName: string; // ชื่อ Sheet ต้นทาง
}

export interface FilterState {
  srCodes: string[]; // รหัส Sale Rep ที่เลือก (empty = all)
  zpMasterCodes: string[]; // รหัสร้านค้าที่เลือก (empty = all)
  sheetNames: string[]; // Sheet ที่เลือก (empty = all)
}

export type AppStep = 1 | 2 | 3;
