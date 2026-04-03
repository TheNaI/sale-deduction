"use client";

import { AppStep } from "@/lib/types";
import { CheckCircle, Circle, Upload, Table, Filter } from "lucide-react";

interface StepIndicatorProps {
  currentStep: AppStep;
}

const STEPS = [
  { step: 1 as AppStep, label: "Upload ไฟล์", icon: Upload },
  { step: 2 as AppStep, label: "เลือก Sheet", icon: Table },
  { step: 3 as AppStep, label: "ดูผลลัพธ์", icon: Filter },
];

export default function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <div className="flex items-center justify-center gap-0">
      {STEPS.map(({ step, label, icon: Icon }, idx) => {
        const isCompleted = currentStep > step;
        const isActive = currentStep === step;

        return (
          <div key={step} className="flex items-center">
            {/* Step node */}
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={`
                  flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-300
                  ${isCompleted ? "bg-emerald-500 border-emerald-500 text-white" : ""}
                  ${isActive ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/30" : ""}
                  ${!isCompleted && !isActive ? "bg-slate-800 border-slate-600 text-slate-400" : ""}
                `}
              >
                {isCompleted ? (
                  <CheckCircle className="w-5 h-5" />
                ) : isActive ? (
                  <Icon className="w-5 h-5" />
                ) : (
                  <Circle className="w-5 h-5" />
                )}
              </div>
              <span
                className={`text-xs font-medium whitespace-nowrap transition-colors duration-300
                  ${isActive ? "text-indigo-400" : isCompleted ? "text-emerald-400" : "text-slate-500"}
                `}
              >
                {label}
              </span>
            </div>

            {/* Connector line */}
            {idx < STEPS.length - 1 && (
              <div
                className={`w-20 h-0.5 mx-2 mb-5 transition-colors duration-500
                  ${isCompleted ? "bg-emerald-500" : "bg-slate-700"}
                `}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
