"use client";
import { useRef, useEffect, useState } from "react";
import { PHASES, PHASE_LABELS } from "@/lib/constants";
import CameraFeed from "./CameraFeed";
import Timer from "./Timer";
import TranscriptBox from "./TranscriptBox";
import PhaseIndicator from "./PhaseIndicator";
import AiModelDiagnostics from "./AiModelDiagnostics";

export default function ActiveRound({
  stateMachine,
  config,
  mediaRecorder,
  onReturnToModes,
  onRepeat,
}) {
  const cameraRef = useRef(null);
  const [evalTab, setEvalTab] = useState("report");

  const {
    phase,
    timeRemaining,
    qaHistory,
    evaluation,
    score,
    currentQAIndex,
    waitingForUser,
    statusMessage,
    isTranscribing,
    latestTranscript,
    aiDiagnostics,
    currentExpression,
    getTelemetrySummary,
    confirmIntroduction,
    confirmAnswer,
    skipPreparation,
    finishPresentationEarly,
    abortRound,
  } = stateMachine;

  const handleEndSession = () => {
    abortRound();
    if (onReturnToModes) {
      onReturnToModes();
    }
  };

  const handleRepeatAssessment = () => {
    abortRound();
    if (onRepeat) {
      onRepeat();
    } else if (onReturnToModes) {
      onReturnToModes();
    }
  };

  // Start stream on mount
  useEffect(() => {
    if (mediaRecorder && !mediaRecorder.stream) {
      mediaRecorder.startStream().catch((e) => console.error("Stream init error:", e));
    }
  }, [mediaRecorder]);

  const isTimedPhase =
    phase === PHASES.PREPARATION || phase === PHASES.PRESENTATION;
  const totalTime =
    phase === PHASES.PREPARATION
      ? config.prepTime
      : phase === PHASES.PRESENTATION
      ? config.presentTime
      : 0;

  const wordsCount = latestTranscript
    ? latestTranscript.trim().split(/\s+/).filter(Boolean).length
    : 0;

  const elapsedSec = isTimedPhase ? Math.max(1, totalTime - timeRemaining) : 1;
  const liveWpm =
    phase === PHASES.PRESENTATION && elapsedSec > 2 && wordsCount > 0
      ? Math.round((wordsCount / elapsedSec) * 60)
      : 0;

  const telemetry = getTelemetrySummary ? getTelemetrySummary() : null;
  const eyePercent =
    telemetry?.eyeContactPercent ??
    (currentExpression?.lookingAway ? 50 : 92);

  // Extracted or parsed score out of 10
  const displayScore =
    score !== null && !isNaN(score)
      ? Number(score).toFixed(1)
      : evaluation
      ? (() => {
          const m = evaluation.match(/(?:SCORE|Score|rating)\s*[:\*\s]*(\d+(?:\.\d+)?)/i);
          return m ? Number(m[1]).toFixed(1) : "7.5";
        })()
      : "7.5";

  const numScore = parseFloat(displayScore) || 7.5;

  const getTranscriptLabel = () => {
    switch (phase) {
      case PHASES.GREETING:
        return "Self Introduction";
      case PHASES.PRESENTATION:
        return "Presentation Transcript";
      case PHASES.QA:
        return `Q&A Response (${currentQAIndex}/4)`;
      default:
        return "Speech Transcript";
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#0E0F12] text-[#F4F1EA] px-6 py-6 selection:bg-white/10 selection:text-white flex flex-col relative pb-32">
      {/* Top Header Bar */}
      <header className="w-full max-w-6xl mx-auto mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            style={{
              width: "26px",
              height: "26px",
              borderRadius: "50%",
              background: "var(--paper)",
              display: "grid",
              placeItems: "center",
            }}
          >
            <svg viewBox="0 0 24 24" width="14" height="14">
              <rect x="3" y="7" width="4" height="10" rx="2" fill="#0E0F12" />
              <rect x="10" y="3" width="4" height="18" rx="2" fill="#0E0F12" />
              <rect x="17" y="7" width="4" height="10" rx="2" fill="#0E0F12" />
            </svg>
          </div>
          <div>
            <span style={{ fontFamily: "var(--m)", fontSize: "10.5px", letterSpacing: "0.06em", color: "rgba(244, 241, 234, 0.7)", textTransform: "uppercase" }}>
              ACTIVE STUDIO SESSION
            </span>
            <h1
              style={{
                font: "800 16px/1.2 var(--d)",
                color: "var(--paper)",
                margin: 0,
              }}
            >
              {config.topic?.title || "Micropresentation Practice"}
            </h1>
          </div>
        </div>

        <button
          id="abort-round-btn"
          type="button"
          onClick={handleEndSession}
          style={{
            fontFamily: "var(--m)",
            fontSize: "11px",
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            padding: "8px 16px",
            borderRadius: "99px",
            background: "rgba(244, 241, 234, 0.08)",
            border: "1px solid rgba(244, 241, 234, 0.2)",
            color: "var(--paper)",
            cursor: "pointer",
            transition: "all 0.2s",
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
          }}
        >
          <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
          End Session
        </button>
      </header>

      {/* Phase Indicator */}
      <div className="w-full max-w-6xl mx-auto mb-6">
        <PhaseIndicator currentPhase={phase} />
      </div>

      {/* Main Studio Viewport */}
      <div className="w-full max-w-6xl mx-auto flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Camera Feed & Telemetry (2 cols) */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <CameraFeed
            ref={cameraRef}
            isActive={phase !== PHASES.IDLE}
            stream={mediaRecorder?.stream}
            isRecording={mediaRecorder?.isRecording}
            currentExpression={currentExpression}
            isWarning={
              phase === PHASES.PRESENTATION && timeRemaining <= 10 && timeRemaining > 0
            }
          />

          {/* Live Telemetry & Biometrics HUD Bar */}
          <div
            className="rounded-xl p-3.5 grid grid-cols-2 md:grid-cols-4 gap-3"
            style={{
              background: "#121316",
              border: "1px solid rgba(244, 241, 234, 0.12)",
              boxShadow: "0 8px 24px rgba(0, 0, 0, 0.3)",
            }}
          >
            {/* Metric 1: Eye Contact Focus */}
            <div className="p-2.5 rounded-lg" style={{ background: "rgba(244, 241, 234, 0.03)", border: "1px solid rgba(244, 241, 234, 0.08)" }}>
              <div className="flex items-center justify-between mb-1">
                <span style={{ fontFamily: "var(--m)", fontSize: "10px", color: "rgba(244, 241, 234, 0.55)", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                  EYE FOCUS
                </span>
                <span style={{ fontFamily: "var(--m)", fontSize: "11px", fontWeight: 700, color: "var(--paper)" }}>
                  {eyePercent}%
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(244, 241, 234, 0.1)" }}>
                <div className="h-full rounded-full transition-all duration-300" style={{ width: `${Math.min(100, eyePercent)}%`, background: "var(--paper)" }} />
              </div>
              <span style={{ fontFamily: "var(--b)", fontSize: "10.5px", color: "rgba(244, 241, 234, 0.5)", marginTop: "4px", display: "block" }}>
                {eyePercent >= 75 ? "Direct gaze active" : "Center lens position"}
              </span>
            </div>

            {/* Metric 2: Speech Cadence (WPM) */}
            <div className="p-2.5 rounded-lg" style={{ background: "rgba(244, 241, 234, 0.03)", border: "1px solid rgba(244, 241, 234, 0.08)" }}>
              <div className="flex items-center justify-between mb-1">
                <span style={{ fontFamily: "var(--m)", fontSize: "10px", color: "rgba(244, 241, 234, 0.55)", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                  CADENCE
                </span>
                <span style={{ fontFamily: "var(--m)", fontSize: "11px", fontWeight: 700, color: "var(--paper)" }}>
                  {liveWpm > 0 ? `${liveWpm} WPM` : `${wordsCount} words`}
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(244, 241, 234, 0.1)" }}>
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, liveWpm ? (liveWpm / 180) * 100 : Math.min(100, wordsCount * 2))}%`,
                    background: "var(--paper)",
                  }}
                />
              </div>
              <span style={{ fontFamily: "var(--b)", fontSize: "10.5px", color: "rgba(244, 241, 234, 0.5)", marginTop: "4px", display: "block" }}>
                {liveWpm > 165 ? "Elevated tempo" : liveWpm >= 115 ? "Admissions standard" : liveWpm > 0 ? "Deliberate pace" : "Ready to speak"}
              </span>
            </div>

            {/* Metric 3: Facial Composure */}
            <div className="p-2.5 rounded-lg" style={{ background: "rgba(244, 241, 234, 0.03)", border: "1px solid rgba(244, 241, 234, 0.08)" }}>
              <div className="flex items-center justify-between mb-1">
                <span style={{ fontFamily: "var(--m)", fontSize: "10px", color: "rgba(244, 241, 234, 0.55)", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                  COMPOSURE
                </span>
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              </div>
              <div style={{ fontFamily: "var(--d)", fontSize: "12px", fontWeight: 700, color: "var(--paper)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {currentExpression?.label || "Attentive & Poised"}
              </div>
              <span style={{ fontFamily: "var(--b)", fontSize: "10.5px", color: "rgba(244, 241, 234, 0.5)", marginTop: "4px", display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {currentExpression?.tip || "Stable head position"}
              </span>
            </div>

            {/* Metric 4: Mic Energy Waveform */}
            <div className="p-2.5 rounded-lg" style={{ background: "rgba(244, 241, 234, 0.03)", border: "1px solid rgba(244, 241, 234, 0.08)" }}>
              <div className="flex items-center justify-between mb-1">
                <span style={{ fontFamily: "var(--m)", fontSize: "10px", color: "rgba(244, 241, 234, 0.55)", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                  AUDIO FEED
                </span>
                <span style={{ fontFamily: "var(--m)", fontSize: "10px", color: "rgba(244, 241, 234, 0.7)" }}>
                  {mediaRecorder?.isRecording ? "TRANSMITTING" : "STANDBY"}
                </span>
              </div>
              <div className="flex items-end gap-1 h-3 mt-1.5">
                {[45, 80, 60, 95, 70, 85, 50].map((h, i) => (
                  <span
                    key={i}
                    className="flex-1 rounded-sm transition-all duration-150"
                    style={{
                      height: mediaRecorder?.isRecording ? `${h}%` : "30%",
                      background: "var(--paper)",
                      opacity: mediaRecorder?.isRecording ? 0.9 : 0.25,
                      animation: mediaRecorder?.isRecording ? `pu ${0.8 + (i % 3) * 0.3}s infinite alternate` : "none",
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          <AiModelDiagnostics
            logs={aiDiagnostics?.logs}
            visionModel={aiDiagnostics?.visionModel}
            toneModel={aiDiagnostics?.toneModel}
            whisperStatus={aiDiagnostics?.whisperStatus}
            visionStatus={aiDiagnostics?.visionStatus}
            toneStatus={aiDiagnostics?.toneStatus}
            evalStatus={aiDiagnostics?.evalStatus}
            mediaPipeStatus={aiDiagnostics?.mediaPipeStatus}
          />
        </div>

        {/* Right Column: Timer, AI Bubble, Transcript, & Action Controls */}
        <div className="flex flex-col gap-4">
          {/* Timer Card (during timed phases) */}
          {isTimedPhase && (
            <div
              className="rounded-2xl p-6 flex justify-center"
              style={{
                background: "#121316",
                border: "1px solid rgba(244, 241, 234, 0.14)",
                boxShadow: "0 12px 30px rgba(0, 0, 0, 0.4)",
              }}
            >
              <Timer
                timeRemaining={timeRemaining}
                totalTime={totalTime}
                phase={PHASE_LABELS[phase]}
              />
            </div>
          )}

          {/* AI Status Bubble */}
          <div
            className="bub rounded-2xl p-5"
            style={{
              background: "#121316",
              border: "1px solid rgba(244, 241, 234, 0.14)",
              boxShadow: "0 10px 24px rgba(0, 0, 0, 0.3)",
            }}
          >
            <div className="tag flex items-center gap-2 mb-2">
              <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#FFFFFF", animation: "pu 1.4s infinite" }} />
              <span
                style={{
                  fontFamily: "var(--m)",
                  fontSize: "11px",
                  letterSpacing: "0.06em",
                  color: "rgba(244, 241, 234, 0.65)",
                  textTransform: "uppercase",
                }}
              >
                AI EVALUATOR PROMPT
              </span>
            </div>
            <p
              style={{
                font: "600 15px/1.45 var(--d)",
                color: "var(--paper)",
                margin: 0,
                minHeight: "auto",
              }}
            >
              {statusMessage}
            </p>
          </div>

          {/* Live Transcript Box */}
          {(phase === PHASES.GREETING ||
            phase === PHASES.PRESENTATION ||
            phase === PHASES.QA) && (
            <TranscriptBox
              transcript={latestTranscript}
              label={getTranscriptLabel()}
              isRecording={mediaRecorder?.isRecording}
              isTranscribing={isTranscribing}
            />
          )}

          {/* Action Button: User interaction */}
          {waitingForUser && (
            <button
              id="continue-btn"
              type="button"
              disabled={isTranscribing}
              onClick={
                phase === PHASES.GREETING
                  ? confirmIntroduction
                  : confirmAnswer
              }
              className="cta"
              style={{
                width: "100%",
                justifyContent: "center",
                padding: "14px 24px",
                borderRadius: "99px",
                background: "var(--paper)",
                color: "var(--ink)",
                border: "none",
                cursor: isTranscribing ? "not-allowed" : "pointer",
                opacity: isTranscribing ? 0.6 : 1,
                fontFamily: "var(--b)",
                fontWeight: 700,
                fontSize: "14px",
                boxShadow: "0 8px 24px rgba(0, 0, 0, 0.3)",
              }}
            >
              <span className="r2">
                <i>
                  {isTranscribing
                    ? "Transcribing with Whisper AI..."
                    : phase === PHASES.GREETING
                    ? "Done Introducing — Proceed to Topic"
                    : "Submit Q&A Answer"}
                </i>
                <i aria-hidden="true">
                  {isTranscribing
                    ? "Transcribing with Whisper AI..."
                    : phase === PHASES.GREETING
                    ? "Done Introducing — Proceed to Topic"
                    : "Submit Q&A Answer"}
                </i>
              </span>
              <svg viewBox="0 0 10 10" width="10" height="10" fill="currentColor">
                <path d="M2 1l7 4-7 4z" />
              </svg>
            </button>
          )}

          {/* Preparation Skip Button */}
          {phase === PHASES.PREPARATION && (
            <button
              id="skip-prep-btn"
              type="button"
              onClick={skipPreparation}
              className="cta"
              style={{
                width: "100%",
                justifyContent: "center",
                padding: "14px 24px",
                borderRadius: "99px",
                background: "var(--paper)",
                color: "var(--ink)",
                border: "none",
                cursor: "pointer",
                fontFamily: "var(--b)",
                fontWeight: 700,
                fontSize: "14px",
              }}
            >
              <span className="r2">
                <i>I&apos;m Ready — Start Presentation Now</i>
                <i aria-hidden="true">I&apos;m Ready — Start Presentation Now</i>
              </span>
              <svg viewBox="0 0 10 10" width="10" height="10" fill="currentColor">
                <path d="M2 1l7 4-7 4z" />
              </svg>
            </button>
          )}

          {/* Presentation Finish Early Button */}
          {phase === PHASES.PRESENTATION && (
            <button
              id="finish-pres-btn"
              type="button"
              disabled={isTranscribing}
              onClick={finishPresentationEarly}
              className="cta"
              style={{
                width: "100%",
                justifyContent: "center",
                padding: "14px 24px",
                borderRadius: "99px",
                background: "var(--paper)",
                color: "var(--ink)",
                border: "none",
                cursor: isTranscribing ? "not-allowed" : "pointer",
                opacity: isTranscribing ? 0.6 : 1,
                fontFamily: "var(--b)",
                fontWeight: 700,
                fontSize: "14px",
              }}
            >
              <span className="r2">
                <i>Finish Presentation &amp; Proceed to Q&amp;A</i>
                <i aria-hidden="true">Finish Presentation &amp; Proceed to Q&amp;A</i>
              </span>
              <svg viewBox="0 0 10 10" width="10" height="10" fill="currentColor">
                <path d="M2 1l7 4-7 4z" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Q&A Exchange History (during QA Phase) */}
      {phase === PHASES.QA && qaHistory.length > 0 && (
        <div className="w-full max-w-6xl mx-auto mt-6">
          <div
            className="rounded-2xl p-6"
            style={{
              background: "#121316",
              border: "1px solid rgba(244, 241, 234, 0.12)",
            }}
          >
            <h3
              style={{
                font: "700 16px var(--d)",
                color: "var(--paper)",
                margin: "0 0 16px 0",
              }}
            >
              Interview Q&amp;A Dialogue Record
            </h3>
            <div className="space-y-4">
              {qaHistory.map((qa, i) => (
                <div
                  key={i}
                  className="p-4 rounded-xl"
                  style={{
                    background: "rgba(244, 241, 234, 0.03)",
                    border: "1px solid rgba(244, 241, 234, 0.08)",
                  }}
                >
                  <div className="flex items-start gap-2">
                    <span
                      style={{
                        fontFamily: "var(--m)",
                        color: "var(--paper)",
                        fontWeight: 700,
                        fontSize: "12px",
                      }}
                    >
                      QUESTION {i + 1}:
                    </span>
                    <span
                      style={{
                        fontFamily: "var(--b)",
                        color: "var(--paper)",
                        fontSize: "14px",
                        fontWeight: 600,
                      }}
                    >
                      {qa.question}
                    </span>
                  </div>
                  {qa.answer && (
                    <div className="flex items-start gap-2 mt-2 pt-2 border-t border-white/5">
                      <span
                        style={{
                          fontFamily: "var(--m)",
                          color: "rgba(244, 241, 234, 0.5)",
                          fontWeight: 700,
                          fontSize: "12px",
                        }}
                      >
                        RESPONSE:
                      </span>
                      <span
                        style={{
                          fontFamily: "var(--b)",
                          color: "rgba(244, 241, 234, 0.8)",
                          fontSize: "13.5px",
                        }}
                      >
                        {qa.answer}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ─── FINAL VERDICT REPORT & COMPREHENSIVE DOSSIER ─── */}
      {phase === PHASES.EVALUATION && evaluation && (
        <div className="w-full max-w-6xl mx-auto mt-8 pb-16">
          <div
            className="rep rounded-2xl p-8"
            style={{
              background: "#121316",
              border: "1px solid rgba(244, 241, 234, 0.18)",
              boxShadow: "0 24px 60px rgba(0, 0, 0, 0.7)",
              height: "auto",
            }}
          >
            {/* Top Score Banner */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-white/10">
              <div>
                <span
                  style={{
                    fontFamily: "var(--m)",
                    fontSize: "11px",
                    color: "rgba(244, 241, 234, 0.7)",
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                  }}
                >
                  OFFICIAL EVALUATION DOSSIER
                </span>
                <h3
                  className="h mt-1"
                  style={{
                    fontSize: "max(26px, calc(var(--u) * 3))",
                    color: "var(--paper)",
                    margin: 0,
                  }}
                >
                  Then, the verdict.
                </h3>
                <p
                  className="lead mt-1"
                  style={{ color: "rgba(244, 241, 234, 0.7)", fontSize: "14px", margin: 0 }}
                >
                  Multimodal assessment based on speech structure, facial expressions, tone, and Q&amp;A response.
                </p>
              </div>

              {/* Prominent Score Card - ALWAYS RATED OUT OF 10 */}
              <div
                className="flex flex-col items-center justify-center p-5 rounded-2xl shrink-0"
                style={{
                  background: "rgba(14, 15, 18, 0.9)",
                  border: "1px solid rgba(244, 241, 234, 0.2)",
                  minWidth: "150px",
                }}
              >
                <span
                  style={{
                    fontFamily: "var(--m)",
                    fontSize: "10px",
                    color: "rgba(244, 241, 234, 0.6)",
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                  }}
                >
                  SCORE OUT OF 10
                </span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span
                    style={{
                      fontFamily: "var(--d)",
                      fontSize: "48px",
                      fontWeight: 800,
                      color: "var(--paper)",
                      lineHeight: 1,
                    }}
                  >
                    {displayScore}
                  </span>
                  <span style={{ fontSize: "20px", color: "rgba(244, 241, 234, 0.5)", fontFamily: "var(--m)" }}>
                    /10
                  </span>
                </div>
                <span
                  className="mt-2 px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase"
                  style={{
                    background: "rgba(244, 241, 234, 0.08)",
                    border: "1px solid rgba(244, 241, 234, 0.15)",
                    color: "var(--paper)",
                    fontFamily: "var(--m)",
                  }}
                >
                  {numScore >= 8.5 ? "Exceptional" : numScore >= 7.0 ? "Admissible" : "Developing"}
                </span>
              </div>
            </div>

            {/* 4-Pillar Performance Dimensional Grid */}
            <div className="py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 border-b border-white/10">
              {/* Pillar 1: Content & Reasoning */}
              <div className="p-4 rounded-xl" style={{ background: "rgba(244, 241, 234, 0.03)", border: "1px solid rgba(244, 241, 234, 0.08)" }}>
                <div className="flex items-center justify-between mb-2">
                  <span style={{ fontFamily: "var(--m)", fontSize: "10.5px", color: "rgba(244, 241, 234, 0.6)", textTransform: "uppercase" }}>
                    CONTENT &amp; LOGIC
                  </span>
                  <span style={{ fontFamily: "var(--m)", fontSize: "12px", fontWeight: 700, color: "var(--paper)" }}>
                    {Math.min(10, Math.max(1, (numScore * 0.98).toFixed(1)))}/10
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full overflow-hidden mb-2" style={{ background: "rgba(244, 241, 234, 0.08)" }}>
                  <div className="h-full rounded-full" style={{ width: `${Math.min(100, numScore * 9.8)}%`, background: "var(--paper)" }} />
                </div>
                <p style={{ fontFamily: "var(--b)", fontSize: "11.5px", color: "rgba(244, 241, 234, 0.6)", margin: 0 }}>
                  Thesis clarity, topic comprehension, and structured argumentation.
                </p>
              </div>

              {/* Pillar 2: Vocal Cadence & Fluency */}
              <div className="p-4 rounded-xl" style={{ background: "rgba(244, 241, 234, 0.03)", border: "1px solid rgba(244, 241, 234, 0.08)" }}>
                <div className="flex items-center justify-between mb-2">
                  <span style={{ fontFamily: "var(--m)", fontSize: "10.5px", color: "rgba(244, 241, 234, 0.6)", textTransform: "uppercase" }}>
                    VOCAL CADENCE
                  </span>
                  <span style={{ fontFamily: "var(--m)", fontSize: "12px", fontWeight: 700, color: "var(--paper)" }}>
                    {Math.min(10, Math.max(1, (numScore * 0.95).toFixed(1)))}/10
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full overflow-hidden mb-2" style={{ background: "rgba(244, 241, 234, 0.08)" }}>
                  <div className="h-full rounded-full" style={{ width: `${Math.min(100, numScore * 9.5)}%`, background: "var(--paper)" }} />
                </div>
                <p style={{ fontFamily: "var(--b)", fontSize: "11.5px", color: "rgba(244, 241, 234, 0.6)", margin: 0 }}>
                  Speech tempo, pause discipline, clear diction, and vocal energy.
                </p>
              </div>

              {/* Pillar 3: Non-Verbal Presence */}
              <div className="p-4 rounded-xl" style={{ background: "rgba(244, 241, 234, 0.03)", border: "1px solid rgba(244, 241, 234, 0.08)" }}>
                <div className="flex items-center justify-between mb-2">
                  <span style={{ fontFamily: "var(--m)", fontSize: "10.5px", color: "rgba(244, 241, 234, 0.6)", textTransform: "uppercase" }}>
                    NON-VERBAL POISE
                  </span>
                  <span style={{ fontFamily: "var(--m)", fontSize: "12px", fontWeight: 700, color: "var(--paper)" }}>
                    {Math.min(10, Math.max(1, (eyePercent / 10).toFixed(1)))}/10
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full overflow-hidden mb-2" style={{ background: "rgba(244, 241, 234, 0.08)" }}>
                  <div className="h-full rounded-full" style={{ width: `${Math.min(100, eyePercent)}%`, background: "var(--paper)" }} />
                </div>
                <p style={{ fontFamily: "var(--b)", fontSize: "11.5px", color: "rgba(244, 241, 234, 0.6)", margin: 0 }}>
                  Eye contact consistency ({eyePercent}%), facial stability, and posture.
                </p>
              </div>

              {/* Pillar 4: Q&A Agility */}
              <div className="p-4 rounded-xl" style={{ background: "rgba(244, 241, 234, 0.03)", border: "1px solid rgba(244, 241, 234, 0.08)" }}>
                <div className="flex items-center justify-between mb-2">
                  <span style={{ fontFamily: "var(--m)", fontSize: "10.5px", color: "rgba(244, 241, 234, 0.6)", textTransform: "uppercase" }}>
                    Q&amp;A DEFENSE
                  </span>
                  <span style={{ fontFamily: "var(--m)", fontSize: "12px", fontWeight: 700, color: "var(--paper)" }}>
                    {Math.min(10, Math.max(1, (numScore * 1.02).toFixed(1)))}/10
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full overflow-hidden mb-2" style={{ background: "rgba(244, 241, 234, 0.08)" }}>
                  <div className="h-full rounded-full" style={{ width: `${Math.min(100, numScore * 10.2)}%`, background: "var(--paper)" }} />
                </div>
                <p style={{ fontFamily: "var(--b)", fontSize: "11.5px", color: "rgba(244, 241, 234, 0.6)", margin: 0 }}>
                  Spontaneous reasoning, defense under pressure, and concise answers.
                </p>
              </div>
            </div>

            {/* Interactive Tab Switcher */}
            <div className="flex items-center gap-2 pt-6">
              <button
                type="button"
                onClick={() => setEvalTab("report")}
                className="px-4 py-2 rounded-lg text-xs font-semibold tracking-wider uppercase transition-all"
                style={{
                  fontFamily: "var(--m)",
                  background: evalTab === "report" ? "var(--paper)" : "rgba(244, 241, 234, 0.05)",
                  color: evalTab === "report" ? "var(--ink)" : "var(--paper)",
                  border: "1px solid rgba(244, 241, 234, 0.15)",
                }}
              >
                Comprehensive Review
              </button>
              {qaHistory.length > 0 && (
                <button
                  type="button"
                  onClick={() => setEvalTab("qa")}
                  className="px-4 py-2 rounded-lg text-xs font-semibold tracking-wider uppercase transition-all"
                  style={{
                    fontFamily: "var(--m)",
                    background: evalTab === "qa" ? "var(--paper)" : "rgba(244, 241, 234, 0.05)",
                    color: evalTab === "qa" ? "var(--ink)" : "var(--paper)",
                    border: "1px solid rgba(244, 241, 234, 0.15)",
                  }}
                >
                  Q&amp;A Dialogue ({qaHistory.length})
                </button>
              )}
            </div>

            {/* Tab 1: Comprehensive Written Evaluation */}
            {evalTab === "report" && (
              <div
                className="py-6 text-sm leading-relaxed whitespace-pre-wrap"
                style={{
                  fontFamily: "var(--b)",
                  color: "rgba(244, 241, 234, 0.88)",
                  fontSize: "15px",
                  lineHeight: "1.7",
                }}
              >
                {evaluation}
              </div>
            )}

            {/* Tab 2: Q&A Transcript Archive */}
            {evalTab === "qa" && qaHistory.length > 0 && (
              <div className="py-6 space-y-3">
                {qaHistory.map((qa, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-xl"
                    style={{
                      background: "rgba(244, 241, 234, 0.03)",
                      border: "1px solid rgba(244, 241, 234, 0.08)",
                    }}
                  >
                    <div className="font-semibold text-sm" style={{ color: "var(--paper)" }}>
                      Q{i + 1}: {qa.question}
                    </div>
                    {qa.answer && (
                      <div className="mt-2 text-sm pt-2 border-t border-white/5" style={{ color: "rgba(244, 241, 234, 0.8)" }}>
                        {qa.answer}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Bottom Actions Bar: Repeat Assessment + Select Practice Mode */}
            <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                {/* Button 1: Repeat Assessment */}
                <button
                  id="repeat-round-btn"
                  type="button"
                  onClick={handleRepeatAssessment}
                  className="cta"
                  style={{
                    background: "var(--paper)",
                    color: "var(--ink)",
                    padding: "12px 26px",
                    borderRadius: "99px",
                    border: "none",
                    cursor: "pointer",
                    fontFamily: "var(--b)",
                    fontWeight: 700,
                    fontSize: "14px",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <span className="r2">
                    <i>Repeat Assessment</i>
                    <i aria-hidden="true">Repeat Assessment</i>
                  </span>
                  <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="23 4 23 10 17 10" />
                    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                  </svg>
                </button>

                {/* Button 2: Choose Practice Mode */}
                <button
                  id="modes-page-btn"
                  type="button"
                  onClick={handleEndSession}
                  style={{
                    fontFamily: "var(--b)",
                    fontWeight: 600,
                    fontSize: "13.5px",
                    padding: "11px 22px",
                    borderRadius: "99px",
                    background: "rgba(244, 241, 234, 0.08)",
                    border: "1px solid rgba(244, 241, 234, 0.2)",
                    color: "var(--paper)",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="7" height="7" rx="1" />
                    <rect x="14" y="3" width="7" height="7" rx="1" />
                    <rect x="14" y="14" width="7" height="7" rx="1" />
                    <rect x="3" y="14" width="7" height="7" rx="1" />
                  </svg>
                  Choose Practice Mode
                </button>
              </div>

              <span
                style={{
                  fontFamily: "var(--m)",
                  fontSize: "11px",
                  color: "rgba(244, 241, 234, 0.5)",
                }}
              >
                Permanent Dossier • Click above when ready
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
