"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { OutstandingRecord, FilterState } from "@/lib/types";
import { getUniqueValues } from "@/lib/utils";
import { Search, X, ChevronDown } from "lucide-react";

interface FilterPanelProps {
  allRecords: OutstandingRecord[];
  filters: FilterState;
  onChange: (filters: FilterState) => void;
}

interface MultiSelectProps {
  label: string;
  /** The value stored in the filter state (what gets filtered on) */
  options: string[];
  /** Optional display label for each option — shown in list; falls back to option value */
  getLabel?: (value: string) => string;
  selected: string[];
  onChange: (selected: string[]) => void;
  placeholder?: string;
}

function MultiSelect({ label, options, getLabel, selected, onChange, placeholder }: MultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const displayLabel = (value: string) => (getLabel ? getLabel(value) : value);

  const filtered = options.filter((o) =>
    displayLabel(o).toLowerCase().includes(search.toLowerCase())
  );

  const toggle = (value: string) => {
    if (selected.includes(value)) onChange(selected.filter((v) => v !== value));
    else onChange([...selected, value]);
  };

  const toggleAll = () => {
    if (selected.length === options.length) onChange([]);
    else onChange([...options]);
  };

  const displayText =
    selected.length === 0
      ? placeholder ?? "ทั้งหมด"
      : selected.length === options.length
      ? "ทั้งหมด"
      : `${selected.length} รายการ`;

  return (
    <div className="relative" ref={ref}>
      <label className="block text-xs text-slate-400 mb-1.5 font-medium">{label}</label>
      <button
        onClick={() => setOpen(!open)}
        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm border transition-all duration-200
          ${open ? "border-indigo-500 bg-slate-800 shadow-lg shadow-indigo-500/10" : "border-slate-600 bg-slate-800 hover:border-slate-500"}`}
      >
        <span className={selected.length > 0 && selected.length < options.length ? "text-indigo-300" : "text-slate-300"}>
          {displayText}
        </span>
        <div className="flex items-center gap-1.5">
          {selected.length > 0 && selected.length < options.length && (
            <span
              role="button"
              aria-label="ล้างตัวกรอง"
              onClick={(e) => { e.stopPropagation(); onChange([]); }}
              className="text-slate-500 hover:text-red-400 transition-colors duration-150 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </span>
          )}
          <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
        </div>
      </button>

      {open && (
        <div className="absolute z-50 top-full mt-1.5 w-full min-w-max bg-slate-800 border border-slate-600 rounded-xl shadow-xl overflow-hidden">
          <div className="p-2 border-b border-slate-700">
            <div className="flex items-center gap-2 px-2 py-1.5 bg-slate-700 rounded-lg">
              <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="ค้นหา..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 bg-transparent text-sm text-slate-200 placeholder-slate-500 outline-none"
                autoFocus
              />
            </div>
          </div>
          <div className="px-3 py-2 border-b border-slate-700">
            <button onClick={toggleAll} className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors duration-150">
              {selected.length === options.length ? "ยกเลิกทั้งหมด" : "เลือกทั้งหมด"}
            </button>
          </div>
          <div className="max-h-52 overflow-y-auto">
            {filtered.length === 0 ? (
              <p className="px-3 py-3 text-slate-500 text-sm text-center">ไม่พบรายการ</p>
            ) : (
              filtered.map((option) => (
                <button
                  key={option}
                  onClick={() => toggle(option)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm text-left transition-colors duration-150
                    ${selected.includes(option) ? "bg-indigo-500/15 text-indigo-300" : "text-slate-300 hover:bg-slate-700"}`}
                >
                  <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-all duration-150
                    ${selected.includes(option) ? "bg-indigo-500 border-indigo-500" : "border-slate-500"}`}
                  >
                    {selected.includes(option) && (
                      <svg viewBox="0 0 10 8" className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M1 4l2.5 2.5L9 1" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </div>
                  <span className="truncate max-w-xs">{displayLabel(option)}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function FilterPanel({ allRecords, filters, onChange }: FilterPanelProps) {
  const srOptions = getUniqueValues(allRecords, "sr");
  const zpCodeOptions = getUniqueValues(allRecords, "zpMasterCode");
  const sheetOptions = getUniqueValues(allRecords, "sheetName");

  // Build a map: zpMasterCode → zpMasterName for display
  const codeToName = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of allRecords) {
      if (r.zpMasterCode && !map.has(r.zpMasterCode)) {
        map.set(r.zpMasterCode, r.zpMasterName);
      }
    }
    return map;
  }, [allRecords]);

  const hasActiveFilters =
    filters.srCodes.length > 0 ||
    filters.zpMasterCodes.length > 0 ||
    filters.sheetNames.length > 0;

  const clearAll = () => onChange({ srCodes: [], zpMasterCodes: [], sheetNames: [] });

  return (
    <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-slate-200 font-semibold text-sm">ตัวกรอง</h3>
        {hasActiveFilters && (
          <button onClick={clearAll} className="text-xs text-red-400 hover:text-red-300 transition-colors duration-150 flex items-center gap-1">
            <X className="w-3 h-3" />
            ล้างทั้งหมด
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MultiSelect
          label="รหัสพนักงาน (SR)"
          options={srOptions}
          selected={filters.srCodes}
          onChange={(v) => onChange({ ...filters, srCodes: v })}
          placeholder="ทุก SR"
        />
        <MultiSelect
          label="ร้านค้า"
          options={zpCodeOptions}
          getLabel={(code) => {
            const name = codeToName.get(code);
            return name ? `${name} (${code})` : code;
          }}
          selected={filters.zpMasterCodes}
          onChange={(v) => onChange({ ...filters, zpMasterCodes: v })}
          placeholder="ทุกร้านค้า"
        />
        <MultiSelect
          label="Sheet"
          options={sheetOptions}
          selected={filters.sheetNames}
          onChange={(v) => onChange({ ...filters, sheetNames: v })}
          placeholder="ทุก Sheet"
        />
      </div>
    </div>
  );
}
