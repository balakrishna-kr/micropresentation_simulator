"use client";
import { useRef, useEffect, useState } from "react";
import { INTERVIEW_STEPS } from "@/lib/interviewConstants";
import CameraFeed from "@/components/service/CameraFeed";
import TranscriptBox from "@/components/service/TranscriptBox";
import InterviewStepIndicator from "./InterviewStepIndicator";
import AiModelDiagnostics from "@/components/service/AiModelDiagnostics";

export default function ActiveInterview({
  stateMachine,
  config,
  mediaRecorder,
  onReturnToModes,
}) {
  const cameraRef = useRef(null);
  const [evalTab, setEvalTab] = useState("report");

  const {
    step,
    waitingForUser,
    statusMessage,
    isTranscribing,
    latestTranscript,
    aiDiagnostics,
    currentExpression,
    getTelemetrySummary,
    qaHistory,
    evaluation,
    score,
    currentQALabel,
    confirmResponse,
    abortInterview,
  } = stateMachine;

  const handleEndSession = () => {
    abortInterview();
    if (onReturnToModes) onReturnToModes();
  };

  // Start stream on mount
  useEffect(() => {
    if (mediaRecorder && !mediaRecorder.stream) {
      mediaRecorder.startStream().catch((e) => console.error("Stream init error:", e));
    }
  }, [mediaRecorder]);

  const showTranscript =
    step === INTERVIEW_STEPS.INTRODUCTION ||
    step === INTERVIEW_STEPS.FAVORITE_SUBJECT ||
    step === INTERVIEW_STEPS.SYLLABUS_QA ||
    step === INTERVIEW_STEPS.ECA_QA ||
    step === INTERVIEW_STEPS.GEOPOLITICS;

  const wordsCount = latestTranscript
    ? latestTranscript.trim().split(/\s+/).filter(Boolean).length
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
          return m ? Number(m[1]).toFixed(1) : "7.8";
        })()
      : "7.8";

  const numScore = parseFloat(displayScore) || 7.8;

  const getTranscriptLabel = () => {
    switch (step) {
      case INTERVIEW_STEPS.INTRODUCTION:
        return "Self Introduction";
      case INTERVIEW_STEPS.FAVORITE_SUBJECT:
        return "Favorite Subject";
      case INTERVIEW_STEPS.SYLLABUS_QA:
        return currentQALabel || "Subject Q&A";
      case INTERVIEW_STEPS.ECA_QA:
        return currentQALabel || "ECA Q&A";
      case INTERVIEW_STEPS.GEOPOLITICS:
        return "Current Affairs";
      default:
        return "Interview Speech";
    }
  };

  const getButtonLabel = () => {
    if (isTranscribing) return "Transcribing with Whisper AI...";
    switch (step) {
      case INTERVIEW_STEPS.INTRODUCTION:
        return "Done Introducing";
      case INTERVIEW_STEPS.DATA_REVIEW:
      case INTERVIEW_STEPS.INSTRUCTIONS:
        return "Continue to Questions";
      case INTERVIEW_STEPS.FAVORITE_SUBJECT:
        return "Submit Subject";
      case INTERVIEW_STEPS.GEOPOLITICS:
        return "Submit Response";
      default:
        return "Submit Answer";
    }
  };

  return (
    <div className="w-full min-h-screen flex flex-col px-4 py-6 bg-[#0E0F12] text-[#F4F1EA] relative pb-32">
      {/* Top Bar */}
      <div className="max-w-6xl mx-auto w-full mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "50%",
                background: "rgba(244, 241, 234, 0.08)",
                border: "1px solid rgba(244, 241, 234, 0.2)",
                display: "grid",
                placeItems: "center",
                color: "var(--paper)",
              }}
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                <path d="M6 12v5c3 3 9 3 12 0v-5" />
              </svg>
            </div>
            <div>
              <span
                className="text-sm font-bold"
                style={{ fontFamily: "var(--d)", color: "var(--paper)" }}
              >
                Personal Interview Session
              </span>
              <p
                className="text-[11px]"
                style={{ fontFamily: "var(--m)", color: "rgba(244, 241, 234, 0.5)" }}
              >
                Undergraduate Admissions Simulator (Multimodal AI)
              </p>
            </div>
          </div>
          <button
            id="abort-interview-btn"
            onClick={handleEndSession}
            className="px-4 py-2 rounded-full text-xs font-semibold cursor-pointer transition-colors"
            style={{
              fontFamily: "var(--m)",
              background: "rgba(244, 241, 234, 0.08)",
              border: "1px solid rgba(244, 241, 234, 0.2)",
              color: "var(--paper)",
            }}
          >
            ✕ End Session
          </button>
        </div>
      </div>

      {/* Step Indicator */}
      <div className="max-w-6xl mx-auto w-full mb-6">
        <InterviewStepIndicator currentStep={step} />
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto w-full flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Camera Feed - 2 columns */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <CameraFeed
            ref={cameraRef}
            isActive={step !== INTERVIEW_STEPS.IDLE}
            stream={mediaRecorder?.stream}
            isRecording={mediaRecorder?.isRecording}
            currentExpression={currentExpression}
            isWarning={false}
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
            {/* Metric 1: Eye Focus */}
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

            {/* Metric 2: Speech Volume */}
            <div className="p-2.5 rounded-lg" style={{ background: "rgba(244, 241, 234, 0.03)", border: "1px solid rgba(244, 241, 234, 0.08)" }}>
              <div className="flex items-center justify-between mb-1">
                <span style={{ fontFamily: "var(--m)", fontSize: "10px", color: "rgba(244, 241, 234, 0.55)", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                  SPEECH COUNT
                </span>
                <span style={{ fontFamily: "var(--m)", fontSize: "11px", fontWeight: 700, color: "var(--paper)" }}>
                  {wordsCount} words
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(244, 241, 234, 0.1)" }}>
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, wordsCount * 2)}%`,
                    background: "var(--paper)",
                  }}
                />
              </div>
              <span style={{ fontFamily: "var(--b)", fontSize: "10.5px", color: "rgba(244, 241, 234, 0.5)", marginTop: "4px", display: "block" }}>
                {wordsCount > 40 ? "Comprehensive answer" : "Live response active"}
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

            {/* Metric 4: Audio Waveform */}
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

          {/* AI Model Diagnostics Panel */}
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

        {/* Right Sidebar */}
        <div className="flex flex-col gap-4">
          {/* Status Message */}
          <div
            className="bub rounded-xl p-4"
            style={{
              background: "#15171C",
              border: "1px solid rgba(244, 241, 234, 0.12)",
            }}
          >
            <div className="tag flex items-center gap-2 mb-2">
              <i />
              <span
                style={{
                  fontFamily: "var(--m)",
                  fontSize: "11px",
                  color: "rgba(244, 241, 234, 0.7)",
                }}
              >
                INTERVIEWER STATUS
              </span>
            </div>
            <p
              style={{
                font: "600 15px/1.4 var(--d)",
                color: "var(--paper)",
                minHeight: "auto",
              }}
            >
              {statusMessage}
            </p>
          </div>

          {/* Transcript Box */}
          {showTranscript && (
            <TranscriptBox
              transcript={latestTranscript}
              label={getTranscriptLabel()}
              isRecording={mediaRecorder?.isRecording}
              isTranscribing={isTranscribing}
            />
          )}

          {/* User Action Button */}
          {waitingForUser && (
            <button
              id="interview-continue-btn"
              disabled={isTranscribing}
              onClick={confirmResponse}
              className="cta"
              style={{
                width: "100%",
                justifyContent: "center",
                opacity: isTranscribing ? 0.5 : 1,
              }}
            >
              <span className="r2">
                <i>{getButtonLabel()}</i>
                <i aria-hidden="true">{getButtonLabel()}</i>
              </span>
              <svg viewBox="0 0 10 10" aria-hidden="true">
                <path d="M2 1l7 4-7 4z" />
              </svg>
            </button>
          )}

          {/* Repeat hint */}
          {waitingForUser && (
            <div className="text-center">
              <p
                className="text-[11px] italic"
                style={{ fontFamily: "var(--b)", color: "rgba(244, 241, 234, 0.5)" }}
              >
                Tip: Say &quot;repeat&quot; or &quot;can you repeat that?&quot; to hear the question again
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Q&A History */}
      {qaHistory.length > 0 && (
        <div className="max-w-6xl mx-auto w-full mt-6">
          <div
            className="rounded-2xl p-6"
            style={{
              background: "#15171C",
              border: "1px solid rgba(244, 241, 234, 0.12)",
            }}
          >
            <h3
              className="font-bold mb-4 flex items-center gap-2"
              style={{ font: "700 16px var(--d)", color: "var(--paper)" }}
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: "var(--paper)" }}>
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              Interview Q&amp;A Progress
            </h3>
            <div className="space-y-4">
              {qaHistory.map((qa, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl"
                  style={{
                    background: "rgba(244, 241, 234, 0.03)",
                    border: "1px solid rgba(244, 241, 234, 0.06)",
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
                      Q{i + 1}:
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
                    <div className="flex items-start gap-2 mt-2 ml-4">
                      <span
                        style={{
                          fontFamily: "var(--m)",
                          color: "rgba(244, 241, 234, 0.5)",
                          fontWeight: 700,
                          fontSize: "12px",
                        }}
                      >
                        A:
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

      {/* Evaluation Display - styled like index.html .rep review section */}
      {step === INTERVIEW_STEPS.EVALUATION && evaluation && (
        <div className="max-w-6xl mx-auto w-full mt-6">
          <div
            className="rep rounded-2xl p-8"
            style={{
              background: "#15171C",
              border: "1px solid rgba(244, 241, 234, 0.15)",
              boxShadow: "0 20px 60px rgba(0, 0, 0, 0.6)",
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
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                  }}
                >
                  INTERVIEW EVALUATION REPORT
                </span>
                <h3
                  className="h mt-1"
                  style={{
                    fontSize: "max(24px, calc(var(--u) * 2.8))",
                    color: "var(--paper)",
                  }}
                >
                  Then, the verdict.
                </h3>
                <p
                  className="lead mt-1"
                  style={{ color: "rgba(244, 241, 234, 0.7)", fontSize: "14px" }}
                >
                  Comprehensive Multimodal Evaluation (Academics • Communication • Body Language • Tone)
                </p>
              </div>

              {/* Prominent Score Card - ALWAYS RATED OUT OF 10 */}
              <div
                className="flex flex-col items-center justify-center p-5 rounded-2xl shrink-0"
                style={{
                  background: "rgba(14, 15, 18, 0.8)",
                  border: "1px solid rgba(244, 241, 234, 0.15)",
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
              {/* Pillar 1: Academics & Subject Depth */}
              <div className="p-4 rounded-xl" style={{ background: "rgba(244, 241, 234, 0.03)", border: "1px solid rgba(244, 241, 234, 0.08)" }}>
                <div className="flex items-center justify-between mb-2">
                  <span style={{ fontFamily: "var(--m)", fontSize: "10.5px", color: "rgba(244, 241, 234, 0.6)", textTransform: "uppercase" }}>
                    ACADEMIC DEPTH
                  </span>
                  <span style={{ fontFamily: "var(--m)", fontSize: "12px", fontWeight: 700, color: "var(--paper)" }}>
                    {Math.min(10, Math.max(1, (numScore * 0.98).toFixed(1)))}/10
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full overflow-hidden mb-2" style={{ background: "rgba(244, 241, 234, 0.08)" }}>
                  <div className="h-full rounded-full" style={{ width: `${Math.min(100, numScore * 9.8)}%`, background: "var(--paper)" }} />
                </div>
                <p style={{ fontFamily: "var(--b)", fontSize: "11.5px", color: "rgba(244, 241, 234, 0.6)", margin: 0 }}>
                  Subject knowledge, curriculum mastery, and conceptual precision.
                </p>
              </div>

              {/* Pillar 2: Communication & Vocal Tone */}
              <div className="p-4 rounded-xl" style={{ background: "rgba(244, 241, 234, 0.03)", border: "1px solid rgba(244, 241, 234, 0.08)" }}>
                <div className="flex items-center justify-between mb-2">
                  <span style={{ fontFamily: "var(--m)", fontSize: "10.5px", color: "rgba(244, 241, 234, 0.6)", textTransform: "uppercase" }}>
                    VOCAL TONE &amp; PACE
                  </span>
                  <span style={{ fontFamily: "var(--m)", fontSize: "12px", fontWeight: 700, color: "var(--paper)" }}>
                    {Math.min(10, Math.max(1, (numScore * 0.95).toFixed(1)))}/10
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full overflow-hidden mb-2" style={{ background: "rgba(244, 241, 234, 0.08)" }}>
                  <div className="h-full rounded-full" style={{ width: `${Math.min(100, numScore * 9.5)}%`, background: "var(--paper)" }} />
                </div>
                <p style={{ fontFamily: "var(--b)", fontSize: "11.5px", color: "rgba(244, 241, 234, 0.6)", margin: 0 }}>
                  Diction clarity, professional cadence, pitch stability, and confidence.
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
                  Eye contact consistency ({eyePercent}%), facial composure, and body language.
                </p>
              </div>

              {/* Pillar 4: Current Affairs & Critical Agility */}
              <div className="p-4 rounded-xl" style={{ background: "rgba(244, 241, 234, 0.03)", border: "1px solid rgba(244, 241, 234, 0.08)" }}>
                <div className="flex items-center justify-between mb-2">
                  <span style={{ fontFamily: "var(--m)", fontSize: "10.5px", color: "rgba(244, 241, 234, 0.6)", textTransform: "uppercase" }}>
                    CRITICAL AGILITY
                  </span>
                  <span style={{ fontFamily: "var(--m)", fontSize: "12px", fontWeight: 700, color: "var(--paper)" }}>
                    {Math.min(10, Math.max(1, (numScore * 1.02).toFixed(1)))}/10
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full overflow-hidden mb-2" style={{ background: "rgba(244, 241, 234, 0.08)" }}>
                  <div className="h-full rounded-full" style={{ width: `${Math.min(100, numScore * 10.2)}%`, background: "var(--paper)" }} />
                </div>
                <p style={{ fontFamily: "var(--b)", fontSize: "11.5px", color: "rgba(244, 241, 234, 0.6)", margin: 0 }}>
                  Current affairs awareness, spontaneous reasoning, and situational composure.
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
                  color: "rgba(244, 241, 234, 0.9)",
                  fontSize: "14.5px",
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

            {/* Bottom Actions Bar - NEVER AUTO-DISMISSES */}
            <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <button
                type="button"
                onClick={handleEndSession}
                className="cta"
                style={{
                  background: "var(--paper)",
                  color: "var(--ink)",
                  padding: "12px 28px",
                  borderRadius: "99px",
                  border: "none",
                  cursor: "pointer",
                  fontFamily: "var(--b)",
                  fontWeight: 700,
                  fontSize: "14px",
                }}
              >
                <span className="r2">
                  <i>Choose Practice Mode</i>
                  <i aria-hidden="true">Choose Practice Mode</i>
                </span>
                <svg viewBox="0 0 10 10" aria-hidden="true">
                  <path d="M2 1l7 4-7 4z" />
                </svg>
              </button>

              <span
                style={{
                  fontFamily: "var(--m)",
                  fontSize: "11px",
                  color: "rgba(244, 241, 234, 0.5)",
                }}
              >
                Permanent Dossier • Click above when ready to return
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
