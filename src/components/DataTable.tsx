"use client";

import { useState, useMemo } from "react";
import { OutstandingRecord } from "@/lib/types";
import { formatNumber } from "@/lib/utils";
import { ArrowUpDown, ArrowUp, ArrowDown, Download } from "lucide-react";
import { exportToExcel } from "@/lib/excel";

interface DataTableProps {
  records: OutstandingRecord[];
  fileName?: string;
}

type SortField = keyof Pick<OutstandingRecord, "sr" | "zpMasterCode" | "zpMasterName" | "outstanding" | "sheetName">;
type SortDir = "asc" | "desc";

const COLUMNS: { key: SortField; label: string; align?: "right" }[] = [
  { key: "sr", label: "SR (รหัสพนักงาน)" },
  { key: "zpMasterCode", label: "ZP Master Code" },
  { key: "zpMasterName", label: "ZP Master Name" },
  { key: "outstanding", label: "Outstanding", align: "right" },
  { key: "sheetName", label: "Sheet" },
];

const PAGE_SIZES = [20, 50, 100];

export default function DataTable({ records, fileName }: DataTableProps) {
  const [sortField, setSortField] = useState<SortField>("sr");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const sorted = useMemo(() => {
    return [...records].sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      let cmp: number;
      if (typeof aVal === "number" && typeof bVal === "number") {
        cmp = aVal - bVal;
      } else {
        cmp = String(aVal).localeCompare(String(bVal), "th");
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [records, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * pageSize;
  const pageRows = sorted.slice(pageStart, pageStart + pageSize);

  const handleSort = (field: SortField) => {
    if (field === sortField) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
    setPage(1);
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (field !== sortField) return <ArrowUpDown className="w-3.5 h-3.5 text-slate-600" />;
    return sortDir === "asc" ? (
      <ArrowUp className="w-3.5 h-3.5 text-indigo-400" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-indigo-400" />
    );
  };

  const handleExport = () => {
    const exportName = fileName
      ? `outstanding_${fileName.replace(/\.[^.]+$/, "")}.xlsx`
      : "outstanding_result.xlsx";
    exportToExcel(sorted, exportName);
  };

  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-slate-500">
        <p className="text-lg font-medium">ไม่พบข้อมูลที่ตรงกับตัวกรอง</p>
        <p className="text-sm mt-1">ลองเปลี่ยน Filter หรือล้างตัวกรองทั้งหมด</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <p className="text-slate-400 text-sm">
          แสดง{" "}
          <span className="text-slate-200 font-medium">
            {Math.min(pageStart + 1, sorted.length)}–{Math.min(pageStart + pageSize, sorted.length)}
          </span>{" "}
          จาก{" "}
          <span className="text-slate-200 font-medium">{sorted.length.toLocaleString()}</span>{" "}
          รายการ
        </p>

        <div className="flex items-center gap-2">
          <select
            value={pageSize}
            onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
            className="text-sm bg-slate-800 border border-slate-600 text-slate-300 rounded-lg px-2 py-1.5 outline-none focus:border-indigo-500"
          >
            {PAGE_SIZES.map((s) => (
              <option key={s} value={s}>{s} รายการ/หน้า</option>
            ))}
          </select>

          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium transition-all duration-200 shadow-md shadow-emerald-500/20"
          >
            <Download className="w-3.5 h-3.5" />
            Export Excel
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-800 border-b border-slate-700">
                <th className="px-3 py-3 text-slate-500 text-xs font-medium text-left w-12">
                  #
                </th>
                {COLUMNS.map(({ key, label, align }) => (
                  <th
                    key={key}
                    onClick={() => handleSort(key)}
                    className={`px-4 py-3 text-slate-400 text-xs font-medium cursor-pointer hover:text-slate-200 transition-colors duration-150 select-none
                      ${align === "right" ? "text-right" : "text-left"}
                    `}
                  >
                    <span className="flex items-center gap-1.5 whitespace-nowrap">
                      {label}
                      <SortIcon field={key} />
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {pageRows.map((row, idx) => (
                <tr
                  key={`${row.sheetName}-${pageStart + idx}`}
                  className="bg-slate-900/40 hover:bg-slate-800/60 transition-colors duration-100"
                >
                  <td className="px-3 py-3 text-slate-600 text-xs tabular-nums">
                    {pageStart + idx + 1}
                  </td>
                  <td className="px-4 py-3 text-indigo-300 font-mono font-medium">
                    {row.sr || "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-300 font-mono text-xs">
                    {row.zpMasterCode || "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-200 max-w-xs truncate">
                    {row.zpMasterName || "—"}
                  </td>
                  <td className={`px-4 py-3 text-right font-semibold tabular-nums
                    ${row.outstanding < 0 ? "text-red-400" : row.outstanding === 0 ? "text-slate-500" : "text-emerald-400"}
                  `}>
                    {formatNumber(row.outstanding)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded-md bg-slate-700 text-slate-300 text-xs">
                      {row.sheetName}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-1.5">
          <button
            onClick={() => setPage(1)}
            disabled={currentPage === 1}
            className="px-2.5 py-1.5 rounded-lg text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-150"
          >
            «
          </button>
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-2.5 py-1.5 rounded-lg text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-150"
          >
            ‹
          </button>

          {Array.from({ length: Math.min(7, totalPages) }, (_, i) => {
            let pageNum: number;
            if (totalPages <= 7) {
              pageNum = i + 1;
            } else if (currentPage <= 4) {
              pageNum = i + 1;
            } else if (currentPage >= totalPages - 3) {
              pageNum = totalPages - 6 + i;
            } else {
              pageNum = currentPage - 3 + i;
            }
            return (
              <button
                key={pageNum}
                onClick={() => setPage(pageNum)}
                className={`px-3 py-1.5 rounded-lg text-xs transition-all duration-150
                  ${currentPage === pageNum
                    ? "bg-indigo-600 text-white font-medium"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-700"
                  }
                `}
              >
                {pageNum}
              </button>
            );
          })}

          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-2.5 py-1.5 rounded-lg text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-150"
          >
            ›
          </button>
          <button
            onClick={() => setPage(totalPages)}
            disabled={currentPage === totalPages}
            className="px-2.5 py-1.5 rounded-lg text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-150"
          >
            »
          </button>
        </div>
      )}
    </div>
  );
}
