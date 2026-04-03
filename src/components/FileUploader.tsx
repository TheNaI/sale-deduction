"use client";

import { useCallback, useRef, useState } from "react";
import { Upload, FileSpreadsheet, X } from "lucide-react";
import { formatFileSize } from "@/lib/utils";

interface FileUploaderProps {
  onFileLoaded: (buffer: ArrayBuffer, fileName: string) => void;
  onReadProgress?: (pct: number) => void; // 0–100 during FileReader
}

export default function FileUploader({ onFileLoaded, onReadProgress }: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [loadedFile, setLoadedFile] = useState<{ name: string; size: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(
    (file: File) => {
      setError(null);
      const ext = file.name.split(".").pop()?.toLowerCase();
      if (!ext || !["xlsx", "xls", "xlsb"].includes(ext)) {
        setError("รองรับเฉพาะไฟล์ .xlsx, .xls และ .xlsb เท่านั้น");
        return;
      }

      const reader = new FileReader();

      reader.onprogress = (e) => {
        if (e.lengthComputable && onReadProgress) {
          onReadProgress(Math.round((e.loaded / e.total) * 50)); // 0-50%
        }
      };

      reader.onload = (e) => {
        onReadProgress?.(50); // FileReader done = 50%
        const buffer = e.target?.result as ArrayBuffer;
        setLoadedFile({ name: file.name, size: file.size });
        onFileLoaded(buffer, file.name);
      };

      reader.onerror = () => {
        setError("ไม่สามารถอ่านไฟล์ได้ กรุณาลองใหม่");
        onReadProgress?.(0);
      };

      onReadProgress?.(5); // Started
      reader.readAsArrayBuffer(file);
    },
    [onFileLoaded, onReadProgress]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleReset = () => {
    setLoadedFile(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {!loadedFile ? (
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`
            relative flex flex-col items-center justify-center gap-4 p-12 rounded-2xl border-2 border-dashed
            cursor-pointer transition-all duration-300 group
            ${isDragging
              ? "border-indigo-400 bg-indigo-500/10 scale-[1.01]"
              : "border-slate-600 bg-slate-800/50 hover:border-indigo-500 hover:bg-slate-800"
            }
          `}
        >
          <div className={`absolute inset-0 rounded-2xl transition-opacity duration-300 pointer-events-none
            ${isDragging ? "opacity-100" : "opacity-0 group-hover:opacity-100"}
            bg-gradient-to-br from-indigo-500/5 to-purple-500/5`}
          />
          <div className={`flex items-center justify-center w-20 h-20 rounded-2xl transition-all duration-300
            ${isDragging ? "bg-indigo-500/20 scale-110" : "bg-slate-700 group-hover:bg-indigo-500/20 group-hover:scale-105"}`}
          >
            <Upload className={`w-9 h-9 transition-colors duration-300
              ${isDragging ? "text-indigo-400" : "text-slate-400 group-hover:text-indigo-400"}`}
            />
          </div>
          <div className="text-center z-10">
            <p className="text-slate-200 font-semibold text-lg">ลากไฟล์มาวางที่นี่</p>
            <p className="text-slate-400 text-sm mt-1">
              หรือ{" "}
              <span className="text-indigo-400 underline underline-offset-2">คลิกเพื่อเลือกไฟล์</span>
            </p>
            <p className="text-slate-500 text-xs mt-2">รองรับ .xlsx, .xls, .xlsb</p>
          </div>
          <input ref={inputRef} type="file" accept=".xlsx,.xls,.xlsb" className="hidden" onChange={handleChange} />
        </div>
      ) : (
        <div className="flex items-center gap-4 p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30">
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-500/20 shrink-0">
            <FileSpreadsheet className="w-6 h-6 text-emerald-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-slate-100 font-medium truncate">{loadedFile.name}</p>
            <p className="text-slate-400 text-sm">{formatFileSize(loadedFile.size)}</p>
          </div>
          <button
            onClick={handleReset}
            className="flex items-center justify-center w-8 h-8 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-all duration-200"
            aria-label="ลบไฟล์"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      {error && <p className="mt-3 text-red-400 text-sm text-center">{error}</p>}
    </div>
  );
}
