"use client";
import { useState } from "react";

const MicIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
    <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8" />
  </svg>
);

const EyeIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const MeshIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
    <polygon points="12 2 2 7 12 12 22 7 12 2" />
    <polyline points="2 17 12 22 22 17" />
    <polyline points="2 12 12 17 22 12" />
  </svg>
);

const WaveIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="12" y1="1" x2="12" y2="23" />
    <line x1="17" y1="5" x2="17" y2="19" />
    <line x1="7" y1="5" x2="7" y2="19" />
    <line x1="22" y1="9" x2="22" y2="15" />
    <line x1="2" y1="9" x2="2" y2="15" />
  </svg>
);

const CpuIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="4" y="4" width="16" height="16" rx="2" />
    <rect x="9" y="9" width="6" height="6" />
    <line x1="9" y1="1" x2="9" y2="4" />
    <line x1="15" y1="1" x2="15" y2="4" />
    <line x1="9" y1="20" x2="9" y2="23" />
    <line x1="15" y1="20" x2="15" y2="23" />
    <line x1="20" y1="9" x2="23" y2="9" />
    <line x1="20" y1="14" x2="23" y2="14" />
    <line x1="1" y1="9" x2="4" y2="9" />
    <line x1="1" y1="14" x2="4" y2="14" />
  </svg>
);

export default function AiModelDiagnostics({
  logs = [],
  visionModel = "nvidia/nemotron-3.5-super-vl:free",
  toneModel = "nvidia/nemotron-3.5-lightning:free",
  whisperStatus = "CONNECTED",
  visionStatus = "CONNECTED",
  toneStatus = "CONNECTED",
  evalStatus = "CONNECTED",
  mediaPipeStatus = "CONNECTED",
}) {
  const [isOpen, setIsOpen] = useState(false);

  const engines = [
    {
      name: "Whisper Transcription",
      provider: "Groq",
      model: "whisper-large-v3",
      status: whisperStatus,
      icon: <MicIcon />,
    },
    {
      name: "Multimodal Vision AI",
      provider: "OpenRouter",
      model: visionModel || "nvidia/nemotron-3.5-super-vl:free",
      status: visionStatus,
      icon: <EyeIcon />,
    },
    {
      name: "Google MediaPipe",
      provider: "On-Device",
      model: "FaceLandmarker-WASM",
      status: mediaPipeStatus,
      icon: <MeshIcon />,
    },
    {
      name: "Vocal Tone & Emotion AI",
      provider: "OpenRouter",
      model: toneModel || "nvidia/nemotron-3.5-lightning:free",
      status: toneStatus,
      icon: <WaveIcon />,
    },
    {
      name: "Executive Evaluator",
      provider: "Groq",
      model: "openai/gpt-oss-120b",
      status: evalStatus,
      icon: <CpuIcon />,
    },
  ];

  return (
    <div
      className="rounded-xl overflow-hidden shadow-lg transition-all text-xs"
      style={{
        background: "#15171C",
        border: "1px solid rgba(244, 241, 234, 0.1)",
      }}
    >
      {/* Header bar */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-2.5 flex items-center justify-between transition-colors cursor-pointer"
        style={{
          background: "rgba(244, 241, 234, 0.02)",
        }}
      >
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
          <span
            className="font-semibold tracking-wider uppercase text-[11px]"
            style={{ fontFamily: "var(--m)", color: "var(--paper)" }}
          >
            AI Engine Connectivity &amp; Diagnostics
          </span>
          <span
            className="px-2 py-0.5 rounded text-[10px]"
            style={{
              background: "rgba(244, 241, 234, 0.08)",
              color: "var(--paper)",
              fontFamily: "var(--m)",
            }}
          >
            5/5 ACTIVE
          </span>
        </div>
        <div className="flex items-center gap-2" style={{ fontFamily: "var(--m)", color: "rgba(244, 241, 234, 0.5)" }}>
          <span className="text-[11px]">{isOpen ? "Hide Logs ▲" : "View Live Logs ▼"}</span>
        </div>
      </button>

      {/* Model status badges grid */}
      <div
        className="p-3 grid grid-cols-2 gap-2 border-t"
        style={{
          borderTopColor: "rgba(244, 241, 234, 0.08)",
          background: "rgba(14, 15, 18, 0.5)",
        }}
      >
        {engines.map((eng, i) => (
          <div
            key={i}
            className="flex items-center justify-between p-2 rounded-lg"
            style={{
              background: "#121418",
              border: "1px solid rgba(244, 241, 234, 0.08)",
            }}
          >
            <div className="flex items-center gap-2 overflow-hidden">
              <span className="shrink-0 text-white/80 flex items-center">{eng.icon}</span>
              <div className="min-w-0">
                <div
                  className="font-medium truncate text-[11px]"
                  style={{ fontFamily: "var(--b)", color: "var(--paper)" }}
                >
                  {eng.name}
                </div>
                <div
                  className="text-[10px] truncate"
                  style={{ fontFamily: "var(--m)", color: "rgba(244, 241, 234, 0.5)" }}
                >
                  {eng.provider} • {eng.model.split(":")[0].split("/").pop()}
                </div>
              </div>
            </div>
            <span
              className="shrink-0 ml-2 px-1.5 py-0.5 rounded text-[9.5px] font-medium uppercase"
              style={{
                fontFamily: "var(--m)",
                background:
                  eng.status === "CONNECTED"
                    ? "rgba(244, 241, 234, 0.1)"
                    : "rgba(244, 241, 234, 0.05)",
                color:
                  eng.status === "CONNECTED" ? "var(--paper)" : "rgba(244, 241, 234, 0.5)",
              }}
            >
              {eng.status === "CONNECTED" ? "READY" : eng.status}
            </span>
          </div>
        ))}
      </div>

      {/* Expandable live logs drawer */}
      {isOpen && (
        <div
          className="p-3 border-t max-h-48 overflow-y-auto"
          style={{
            borderTopColor: "rgba(244, 241, 234, 0.08)",
            background: "#0E0F12",
            fontFamily: "var(--m)",
          }}
        >
          <div className="text-[11px] mb-2 font-semibold uppercase" style={{ color: "var(--paper)" }}>
            Real-Time Engine Telemetry:
          </div>
          {logs && logs.length > 0 ? (
            <div className="space-y-1">
              {logs.map((log, idx) => (
                <div
                  key={idx}
                  className="text-[10px] leading-relaxed break-words"
                  style={{ color: "rgba(244, 241, 234, 0.75)" }}
                >
                  <span style={{ color: "rgba(244, 241, 234, 0.5)" }}>
                    [{log.timestamp ? new Date(log.timestamp).toLocaleTimeString() : log.time || "Live"}]
                  </span>{" "}
                  {log.message || JSON.stringify(log)}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-[10px] italic" style={{ color: "rgba(244, 241, 234, 0.4)" }}>
              No telemetry packets received yet. Models ready to stream on round start.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
