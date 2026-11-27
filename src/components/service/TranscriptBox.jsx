"use client";
import { useEffect, useRef } from "react";

export default function TranscriptBox({
  transcript,
  interimText,
  label,
  isRecording,
  isTranscribing,
}) {
  const boxRef = useRef(null);

  // Auto-scroll to bottom when new text appears
  useEffect(() => {
    if (boxRef.current) {
      boxRef.current.scrollTop = boxRef.current.scrollHeight;
    }
  }, [transcript, interimText, isTranscribing]);

  return (
    <div
      className="rounded-xl overflow-hidden shadow-lg"
      id="transcript-box"
      style={{
        background: "#15171C",
        border: "1px solid rgba(244, 241, 234, 0.12)",
      }}
    >
      {/* Header */}
      <div
        className="px-4 py-2.5 border-b flex items-center justify-between"
        style={{
          borderBottomColor: "rgba(244, 241, 234, 0.08)",
          background: "rgba(244, 241, 234, 0.02)",
        }}
      >
        <div className="flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${
              isTranscribing
                ? "bg-white animate-spin"
                : isRecording
                ? "bg-white animate-pulse"
                : "bg-white/80"
            }`}
          />
          <span
            className="text-xs font-semibold tracking-wider uppercase"
            style={{ fontFamily: "var(--m)", color: "var(--paper)" }}
          >
            {label || "Speech Transcript"}
          </span>
        </div>
        <div
          className="text-[11px]"
          style={{ fontFamily: "var(--m)", color: "rgba(244, 241, 234, 0.5)" }}
        >
          {isTranscribing
            ? "Groq Whisper"
            : transcript
            ? `${transcript.trim().split(/\s+/).filter(Boolean).length} words`
            : "Whisper Large v3"}
        </div>
      </div>

      {/* Transcript Content */}
      <div
        ref={boxRef}
        className="transcript-box p-4 min-h-[120px] max-h-[200px] text-sm leading-relaxed overflow-y-auto"
        style={{ fontFamily: "var(--b)", color: "var(--paper)" }}
      >
        {isTranscribing ? (
          <div className="flex items-center gap-3 py-4 animate-pulse" style={{ color: "var(--paper)" }}>
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin shrink-0" />
            <span className="text-xs font-medium">
              Transcribing audio with Groq Whisper-large-v3...
            </span>
          </div>
        ) : transcript || interimText ? (
          <div>
            <span style={{ color: "var(--paper)" }}>{transcript}</span>
            {interimText && (
              <span style={{ color: "rgba(244, 241, 234, 0.5)" }} className="italic ml-1">
                {interimText}
              </span>
            )}
          </div>
        ) : isRecording ? (
          <div className="flex items-center gap-2 py-4 text-xs italic" style={{ color: "rgba(244, 241, 234, 0.6)" }}>
            <span className="w-2 h-2 rounded-full bg-white animate-ping shrink-0" />
            <span>Recording speech... click submit or wait for timer when done.</span>
          </div>
        ) : (
          <span className="italic text-xs" style={{ color: "rgba(244, 241, 234, 0.4)" }}>
            Audio transcript will appear here after recording...
          </span>
        )}
      </div>
    </div>
  );
}
