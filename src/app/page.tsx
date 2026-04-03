"use client";

import { useState, useMemo, useCallback } from "react";
import { AppStep, FilterState, OutstandingRecord, SheetInfo } from "@/lib/types";
import { analyzeWorkbook, extractRecords } from "@/lib/excel";
import { applyFilters } from "@/lib/utils";

import StepIndicator from "@/components/StepIndicator";
import FileUploader from "@/components/FileUploader";
import SheetSelector from "@/components/SheetSelector";
import FilterPanel from "@/components/FilterPanel";
import SummaryCards from "@/components/SummaryCards";
import DataTable from "@/components/DataTable";
import LoadingModal from "@/components/LoadingModal";

import { ArrowLeft } from "lucide-react";

type LoadingState = { active: true; progress: number; message: string } | { active: false };

export default function Home() {
  const [step, setStep] = useState<AppStep>(1);
  const [fileBuffer, setFileBuffer] = useState<ArrayBuffer | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [sheetInfos, setSheetInfos] = useState<SheetInfo[]>([]);
  const [selectedSheets, setSelectedSheets] = useState<string[]>([]);
  const [allRecords, setAllRecords] = useState<OutstandingRecord[]>([]);
  const [filters, setFilters] = useState<FilterState>({ srCodes: [], zpMasterCodes: [], sheetNames: [] });
  const [loading, setLoading] = useState<LoadingState>({ active: false });

  const showLoading = useCallback((progress: number, message: string) => {
    setLoading({ active: true, progress, message });
  }, []);

  const hideLoading = useCallback(() => {
    setLoading({ active: false });
  }, []);

  // Step 1 → 2: File loaded (buffer from FileReader, 0-50% already shown via onReadProgress)
  const handleFileLoaded = useCallback((buffer: ArrayBuffer, name: string) => {
    setFileBuffer(buffer);
    setFileName(name);

    // 50% = file read done, now analyzing
    showLoading(60, "กำลังวิเคราะห์ Sheets...");

    // Let UI repaint before heavy sync work
    requestAnimationFrame(() => {
      try {
        showLoading(75, "กำลังตรวจสอบ Columns...");
        const { sheetInfos: infos } = analyzeWorkbook(buffer);

        showLoading(95, "กำลังเตรียมรายการ...");
        const eligible = infos.filter((s) => s.hasOutstanding && s.missingColumns.length === 0);
        setSheetInfos(infos);
        setSelectedSheets(eligible.map((s) => s.name));

        showLoading(100, "เสร็จสิ้น!");
        // Short delay so user sees 100% before modal closes
        setTimeout(() => {
          hideLoading();
          setStep(2);
        }, 400);
      } catch (err) {
        hideLoading();
        console.error("Failed to analyze workbook:", err);
      }
    });
  }, [showLoading, hideLoading]);

  // Callback for FileReader progress (0-50%)
  const handleReadProgress = useCallback((pct: number) => {
    showLoading(pct, pct < 20 ? "กำลังอ่านไฟล์..." : "กำลังโหลดข้อมูล...");
  }, [showLoading]);

  // Step 2 → 3: Extract data
  const handleConfirmSheets = useCallback(() => {
    if (!fileBuffer || selectedSheets.length === 0) return;
    showLoading(10, "กำลังดึงข้อมูล...");

    requestAnimationFrame(() => {
      try {
        showLoading(40, `กำลังประมวลผล ${selectedSheets.length} Sheet...`);
        const records = extractRecords(fileBuffer, selectedSheets);
        showLoading(90, "กำลังสรุปผล...");
        setAllRecords(records);
        setFilters({ srCodes: [], zpMasterCodes: [], sheetNames: [] });
        showLoading(100, "เสร็จสิ้น!");
        setTimeout(() => {
          hideLoading();
          setStep(3);
        }, 400);
      } catch (err) {
        hideLoading();
        console.error("Failed to extract records:", err);
      }
    });
  }, [fileBuffer, selectedSheets, showLoading, hideLoading]);

  const handleReset = () => {
    setStep(1);
    setFileBuffer(null);
    setFileName("");
    setSheetInfos([]);
    setSelectedSheets([]);
    setAllRecords([]);
    setFilters({ srCodes: [], zpMasterCodes: [], sheetNames: [] });
    hideLoading();
  };

  const filteredRecords = useMemo(
    () => applyFilters(allRecords, filters),
    [allRecords, filters]
  );

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      {/* Loading modal */}
      {loading.active && (
        <LoadingModal progress={loading.progress} message={loading.message} />
      )}

      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-slate-100 font-bold text-lg tracking-tight">Outstanding Tracker</h1>
            <p className="text-slate-500 text-xs mt-0.5">Sale Rep · ยอดค้างชำระรายร้านค้า</p>
          </div>
          {step > 1 && (
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-all duration-200 text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              เริ่มใหม่
            </button>
          )}
        </div>
      </header>

      {/* Step indicator */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-2">
        <StepIndicator currentStep={step} />
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">

        {/* Step 1: Upload */}
        {step === 1 && (
          <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-slate-100">อัปโหลดไฟล์ Excel</h2>
              <p className="text-slate-400 mt-2 text-sm">
                รองรับไฟล์ .xlsx, .xls และ .xlsb · ระบบอ่านข้อมูลใน Browser ไม่ส่งออกไป Server
              </p>
            </div>
            <FileUploader onFileLoaded={handleFileLoaded} onReadProgress={handleReadProgress} />
          </section>
        )}

        {/* Step 2: Sheet Selection */}
        {step === 2 && (
          <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-slate-100">เลือก Sheet</h2>
              <p className="text-slate-400 mt-2 text-sm">เลือก Sheet ที่ต้องการดึงข้อมูล Outstanding</p>
            </div>
            <SheetSelector
              sheetInfos={sheetInfos}
              selected={selectedSheets}
              onChange={setSelectedSheets}
              onConfirm={handleConfirmSheets}
            />
          </section>
        )}

        {/* Step 3: Results */}
        {step === 3 && (
          <section className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <h2 className="text-2xl font-bold text-slate-100">ผลลัพธ์ Outstanding</h2>
                <p className="text-slate-400 mt-1 text-sm">
                  จาก <span className="text-indigo-400 font-medium">{selectedSheets.length} Sheet</span> ·{" "}
                  ไฟล์: <span className="text-slate-300">{fileName}</span>
                </p>
              </div>
            </div>

            <SummaryCards records={filteredRecords} totalRecords={allRecords.length} />
            <FilterPanel allRecords={allRecords} filters={filters} onChange={setFilters} />
            <DataTable records={filteredRecords} fileName={fileName} />
          </section>
        )}
      </div>
    </main>
  );
}
