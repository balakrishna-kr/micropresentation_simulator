"use client";
import { PHASE_ORDER, PHASE_LABELS } from "@/lib/constants";

export default function PhaseIndicator({ currentPhase }) {
  const currentIndex = PHASE_ORDER.indexOf(currentPhase);

  return (
    <div
      className="flex items-center justify-between w-full gap-2 p-3 rounded-2xl"
      id="phase-indicator"
      style={{
        background: "#15171C",
        border: "1px solid rgba(244, 241, 234, 0.1)",
      }}
    >
      {PHASE_ORDER.map((phase, i) => {
        const isCompleted = i < currentIndex;
        const isCurrent = phase === currentPhase;

        return (
          <div key={phase} className="flex items-center flex-1">
            {/* Step */}
            <div className="flex flex-col items-center flex-1">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300"
                style={{
                  fontFamily: "var(--m)",
                  background: isCompleted || isCurrent
                    ? "var(--paper)"
                    : "rgba(244, 241, 234, 0.05)",
                  color: isCompleted || isCurrent
                    ? "var(--ink)"
                    : "rgba(244, 241, 234, 0.4)",
                  border: isCurrent
                    ? "2px solid var(--paper)"
                    : "1px solid rgba(244, 241, 234, 0.15)",
                  boxShadow: isCurrent ? "0 0 16px rgba(244, 241, 234, 0.25)" : "none",
                }}
              >
                {isCompleted ? "✓" : i + 1}
              </div>
              <span
                className="text-[11px] mt-1.5 text-center font-medium transition-colors"
                style={{
                  fontFamily: "var(--b)",
                  color: isCompleted || isCurrent
                    ? "var(--paper)"
                    : "rgba(244, 241, 234, 0.4)",
                  fontWeight: isCurrent ? 600 : 400,
                }}
              >
                {PHASE_LABELS[phase]}
              </span>
            </div>

            {/* Connector line */}
            {i < PHASE_ORDER.length - 1 && (
              <div
                className="h-[2px] flex-1 mx-2 rounded transition-colors duration-500"
                style={{
                  background: isCompleted
                    ? "var(--paper)"
                    : "rgba(244, 241, 234, 0.12)",
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
