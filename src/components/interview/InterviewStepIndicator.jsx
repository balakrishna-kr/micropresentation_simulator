"use client";
import {
  INTERVIEW_STEP_ORDER,
  INTERVIEW_STEP_LABELS,
} from "@/lib/interviewConstants";

export default function InterviewStepIndicator({ currentStep }) {
  const currentIndex = INTERVIEW_STEP_ORDER.indexOf(currentStep);

  return (
    <div
      className="rounded-2xl px-4 py-3"
      id="interview-step-indicator"
      style={{
        background: "#15171C",
        border: "1px solid rgba(244, 241, 234, 0.1)",
      }}
    >
      <div className="flex items-center justify-between gap-1">
        {INTERVIEW_STEP_ORDER.map((step, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent = step === currentStep;

          return (
            <div key={step} className="flex items-center flex-1">
              {/* Step dot + label */}
              <div className="flex flex-col items-center min-w-0">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-all duration-300"
                  style={{
                    fontFamily: "var(--m)",
                    background: isCompleted || isCurrent
                      ? "var(--paper)"
                      : "rgba(244, 241, 234, 0.05)",
                    color: isCompleted || isCurrent
                      ? "var(--ink)"
                      : "rgba(244, 241, 234, 0.4)",
                    border: isCurrent
                      ? "1.5px solid var(--paper)"
                      : "1px solid rgba(244, 241, 234, 0.15)",
                    boxShadow: isCurrent
                      ? "0 0 12px rgba(244, 241, 234, 0.25)"
                      : "none",
                  }}
                >
                  {isCompleted ? "✓" : index + 1}
                </div>
                <span
                  className="text-[9px] mt-1 text-center leading-tight transition-colors duration-300 truncate max-w-[60px]"
                  style={{
                    fontFamily: "var(--b)",
                    color: isCompleted || isCurrent
                      ? "var(--paper)"
                      : "rgba(244, 241, 234, 0.4)",
                    fontWeight: isCurrent ? 600 : 400,
                  }}
                >
                  {INTERVIEW_STEP_LABELS[step]}
                </span>
              </div>

              {/* Connector line */}
              {index < INTERVIEW_STEP_ORDER.length - 1 && (
                <div
                  className="flex-1 h-[2px] mx-1 mt-[-12px] rounded transition-all duration-500"
                  style={{
                    background: isCompleted
                      ? "var(--paper)"
                      : "rgba(244, 241, 234, 0.1)",
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
