"use client";

import { OutstandingRecord } from "@/lib/types";
import { formatNumber, sumOutstanding, getUniqueValues } from "@/lib/utils";
import { Users, Store, TrendingDown } from "lucide-react";

interface SummaryCardsProps {
  records: OutstandingRecord[];
  totalRecords: number; // before filter
}

export default function SummaryCards({ records, totalRecords }: SummaryCardsProps) {
  const uniqueSR = getUniqueValues(records, "sr").length;
  const uniqueStores = getUniqueValues(records, "zpMasterCode").length;
  const totalOutstanding = sumOutstanding(records);
  const isFiltered = records.length < totalRecords;

  const cards = [
    {
      label: "Sale Rep (SR)",
      value: uniqueSR.toLocaleString(),
      subLabel: "รหัสพนักงาน",
      icon: Users,
      color: "from-indigo-500/20 to-purple-500/20",
      border: "border-indigo-500/20",
      iconBg: "bg-indigo-500/20",
      iconColor: "text-indigo-400",
    },
    {
      label: "ร้านค้า",
      value: uniqueStores.toLocaleString(),
      subLabel: "ZP Master Code",
      icon: Store,
      color: "from-emerald-500/20 to-teal-500/20",
      border: "border-emerald-500/20",
      iconBg: "bg-emerald-500/20",
      iconColor: "text-emerald-400",
    },
    {
      label: "Outstanding รวม",
      value: formatNumber(totalOutstanding),
      subLabel: isFiltered ? `กรองแล้ว ${records.length.toLocaleString()} แถว` : `${records.length.toLocaleString()} แถว`,
      icon: TrendingDown,
      color: "from-amber-500/20 to-orange-500/20",
      border: "border-amber-500/20",
      iconBg: "bg-amber-500/20",
      iconColor: "text-amber-400",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {cards.map(({ label, value, subLabel, icon: Icon, color, border, iconBg, iconColor }) => (
        <div
          key={label}
          className={`relative overflow-hidden rounded-2xl border bg-gradient-to-br p-5 transition-transform duration-200 hover:scale-[1.01] ${color} ${border}`}
        >
          {/* Background glow */}
          <div className="absolute inset-0 bg-slate-900/60 pointer-events-none" />

          <div className="relative flex items-start justify-between gap-3">
            <div>
              <p className="text-slate-400 text-xs font-medium">{label}</p>
              <p className="text-white text-2xl font-bold mt-1 tabular-nums">{value}</p>
              <p className="text-slate-500 text-xs mt-0.5">{subLabel}</p>
            </div>
            <div className={`flex items-center justify-center w-10 h-10 rounded-xl shrink-0 ${iconBg}`}>
              <Icon className={`w-5 h-5 ${iconColor}`} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
