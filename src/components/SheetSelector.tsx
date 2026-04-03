"use client";

import { useState } from "react";
import { SheetInfo } from "@/lib/types";
import { CheckSquare, Square, AlertTriangle, Table, ChevronDown, ChevronUp, EyeOff, Eye } from "lucide-react";

interface SheetSelectorProps {
  sheetInfos: SheetInfo[];
  selected: string[];
  onChange: (selected: string[]) => void;
  onConfirm: () => void;
}

export default function SheetSelector({ sheetInfos, selected, onChange, onConfirm }: SheetSelectorProps) {
  const [expandedSheet, setExpandedSheet] = useState<string | null>(null);
  const [showIneligible, setShowIneligible] = useState(false);

  const eligibleSheets = sheetInfos.filter((s) => s.hasOutstanding);
  const ineligibleSheets = sheetInfos.filter((s) => !s.hasOutstanding);

  const toggleSheet = (name: string) => {
    if (selected.includes(name)) onChange(selected.filter((s) => s !== name));
    else onChange([...selected, name]);
  };

  const toggleAll = () => {
    if (selected.length === eligibleSheets.length) onChange([]);
    else onChange(eligibleSheets.map((s) => s.name));
  };

  const allSelected = selected.length === eligibleSheets.length && eligibleSheets.length > 0;

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-slate-300 text-sm">
          พบ{" "}
          <span className="text-indigo-400 font-semibold">{eligibleSheets.length}</span>{" "}
          Sheet ที่มี column Outstanding
        </p>
        {eligibleSheets.length > 0 && (
          <button
            onClick={toggleAll}
            className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors duration-200 underline underline-offset-2"
          >
            {allSelected ? "ยกเลิกทั้งหมด" : "เลือกทั้งหมด"}
          </button>
        )}
      </div>

      {/* Eligible sheets */}
      <div className="space-y-2">
        {eligibleSheets.map((sheet) => {
          const isChecked = selected.includes(sheet.name);
          const isExpanded = expandedSheet === sheet.name;
          const hasMissing = sheet.missingColumns.length > 0;

          return (
            <div
              key={sheet.name}
              className={`rounded-xl border transition-all duration-200
                ${isChecked ? "border-indigo-500/60 bg-indigo-500/10" : "border-slate-700 bg-slate-800/60 hover:border-slate-600"}`}
            >
              <div className="flex items-center gap-3 p-4">
                <button onClick={() => toggleSheet(sheet.name)} className="shrink-0 transition-transform duration-150 hover:scale-110 active:scale-95">
                  {isChecked ? <CheckSquare className="w-5 h-5 text-indigo-400" /> : <Square className="w-5 h-5 text-slate-500" />}
                </button>
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-slate-700 shrink-0">
                  <Table className="w-4 h-4 text-slate-300" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-slate-100 font-medium truncate">{sheet.name}</p>
                  <p className="text-slate-400 text-xs mt-0.5">
                    {sheet.rowCount.toLocaleString()} แถว · {sheet.headers.length} คอลัมน์
                    {hasMissing && <span className="text-amber-400 ml-2">⚠ ไม่พบ: {sheet.missingColumns.join(", ")}</span>}
                  </p>
                </div>
                <button
                  onClick={() => setExpandedSheet(isExpanded ? null : sheet.name)}
                  className="shrink-0 text-slate-500 hover:text-slate-300 transition-colors duration-200"
                >
                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>

              {isExpanded && (
                <div className="px-4 pb-4 border-t border-slate-700/50">
                  <p className="text-slate-400 text-xs mb-2 mt-3">Columns ที่พบ:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {sheet.headers.map((header) => {
                      const isKey = ["zp master code", "zp master name", "sr", "outstanding"].includes(header.toLowerCase());
                      return (
                        <span key={header} className={`px-2 py-0.5 rounded-md text-xs font-mono
                          ${isKey ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30" : "bg-slate-700 text-slate-400"}`}
                        >
                          {header}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Ineligible sheets — hidden by default */}
      {ineligibleSheets.length > 0 && (
        <div>
          <button
            onClick={() => setShowIneligible((v) => !v)}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-400 text-xs transition-colors duration-200"
          >
            {showIneligible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showIneligible ? "ซ่อน" : "แสดง"} Sheet ที่ไม่มี Outstanding ({ineligibleSheets.length} Sheet)
          </button>

          {showIneligible && (
            <div className="mt-2 space-y-1.5">
              {ineligibleSheets.map((sheet) => (
                <div key={sheet.name} className="flex items-center gap-3 p-3 rounded-xl border border-slate-700/40 bg-slate-800/20 opacity-50">
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                  <span className="text-slate-400 text-sm">{sheet.name}</span>
                  <span className="text-slate-500 text-xs ml-auto">ไม่พบ column Outstanding</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Confirm */}
      <button
        onClick={onConfirm}
        disabled={selected.length === 0}
        className={`w-full py-3 rounded-xl font-semibold text-sm transition-all duration-200
          ${selected.length > 0
            ? "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 active:scale-[0.99]"
            : "bg-slate-700 text-slate-500 cursor-not-allowed"
          }`}
      >
        {selected.length > 0 ? `ดึงข้อมูลจาก ${selected.length} Sheet` : "กรุณาเลือกอย่างน้อย 1 Sheet"}
      </button>
    </div>
  );
}
