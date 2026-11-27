"use client";
import { useState } from "react";
import Link from "next/link";

export default function ModuleSelector({ onSelectMode }) {
  const [isTransitioning, setIsTransitioning] = useState(false);

  const handleStartSimulator = (e) => {
    if (e) e.stopPropagation();
    if (isTransitioning) return;
    setIsTransitioning(true);
    setTimeout(() => {
      onSelectMode("presentation");
    }, 400);
  };
  return (
    <div className="w-full min-h-screen bg-[#0E0F12] text-[#F4F1EA] flex flex-col justify-between selection:bg-white/10 selection:text-white relative pb-16">
      {/* Top Header Bar */}
      <header className="w-full max-w-6xl mx-auto px-6 pt-8 pb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "50%",
              background: "var(--paper)",
              display: "grid",
              placeItems: "center",
              boxShadow: "0 0 0 2px rgba(244, 241, 234, 0.2)",
            }}
          >
            <svg viewBox="0 0 24 24" width="16" height="16">
              <rect x="3" y="7" width="4" height="10" rx="2" fill="#0E0F12" />
              <rect x="10" y="3" width="4" height="18" rx="2" fill="#0E0F12" />
              <rect x="17" y="7" width="4" height="10" rx="2" fill="#0E0F12" />
            </svg>
          </div>
          <span
            className="brand"
            style={{
              font: "800 24px/1 var(--d)",
              letterSpacing: "-0.05em",
              color: "var(--paper)",
            }}
          >
            AI Simulator
          </span>
        </div>

        {/* Central Stage Pill */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            background: "rgba(255, 255, 255, 0.06)",
            border: "1px solid rgba(244, 241, 234, 0.15)",
            borderRadius: "99px",
            padding: "6px 16px",
            fontFamily: "var(--m)",
            fontSize: "11px",
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            color: "var(--paper)",
          }}
        >
          <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--paper)", animation: "pu 1.6s infinite" }} />
          <span>Step 01 / Select Practice Round</span>
        </div>

        {/* Back Link */}
        <Link
          href="/"
          className="navgo"
          style={{
            textDecoration: "none",
            display: "inline-flex",
            alignItems: "center",
            gap: "10px",
            background: "rgba(244, 241, 234, 0.1)",
            color: "var(--paper)",
            borderRadius: "99px",
            padding: "8px 16px 8px 12px",
            font: "600 13px/1 var(--b)",
            border: "1px solid rgba(244, 241, 234, 0.15)",
            transition: "all 0.3s",
          }}
        >
          <span
            style={{
              width: "22px",
              height: "22px",
              borderRadius: "50%",
              background: "rgba(244, 241, 234, 0.15)",
              display: "grid",
              placeItems: "center",
            }}
          >
            <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 6H2M5.5 2.5L2 6l3.5 3.5" />
            </svg>
          </span>
          <span className="r2">
            <i>Return to Home</i>
            <i aria-hidden="true">Return to Home</i>
          </span>
        </Link>
      </header>

      {/* Main Content Area */}
      <main
        className="w-full max-w-6xl mx-auto px-6 py-10 flex-1 flex flex-col justify-center"
        style={{
          transition: "opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1), transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
          opacity: isTransitioning ? 0 : 1,
          transform: isTransitioning ? "translateY(-12px) scale(0.99)" : "translateY(0) scale(1)",
        }}
      >
        {/* Editorial Heading */}
        <div className="mb-12 max-w-2xl">
          <h1
            className="h mb-3"
            style={{
              font: "800 clamp(38px, 4.5vw, 54px)/0.95 var(--d)",
              letterSpacing: "-0.045em",
              color: "var(--paper)",
            }}
          >
            Choose Your Practice Mode.
          </h1>
          <p
            className="lead"
            style={{
              font: "500 16px/1.55 var(--b)",
              color: "rgba(244, 241, 234, 0.72)",
              letterSpacing: "-0.01em",
            }}
          >
            Select your interview track. The micropresentation simulator analyzes your vocal structure, cadence, facial expressions, and body language live as you speak.
          </p>
        </div>

        {/* 2-Column Luxury Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Card 1: Micro-Presentation (Active) */}
          <div
            id="module-presentation"
            onClick={handleStartSimulator}
            className="group cursor-pointer rounded-2xl p-8 transition-all duration-300 relative flex flex-col justify-between"
            style={{
              background: "#121316",
              border: "1px solid rgba(244, 241, 234, 0.16)",
              boxShadow: "0 24px 60px rgba(0, 0, 0, 0.5)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "rgba(244, 241, 234, 0.4)";
              e.currentTarget.style.transform = "translateY(-3px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "rgba(244, 241, 234, 0.16)";
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            <div>
              {/* Card Header Row */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div
                    style={{
                      width: "44px",
                      height: "44px",
                      borderRadius: "12px",
                      background: "rgba(244, 241, 234, 0.08)",
                      border: "1px solid rgba(244, 241, 234, 0.15)",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="var(--paper)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="9" y="2" width="6" height="12" rx="3" />
                      <path d="M5 10a7 7 0 0 0 14 0" />
                      <line x1="12" y1="19" x2="12" y2="22" />
                      <line x1="8" y1="22" x2="16" y2="22" />
                    </svg>
                  </div>
                  <div>
                    <span style={{ fontFamily: "var(--m)", fontSize: "11px", letterSpacing: "0.06em", color: "rgba(244, 241, 234, 0.7)", textTransform: "uppercase" }}>
                      Round 01
                    </span>
                    <h2
                      style={{
                        font: "800 24px/1.1 var(--d)",
                        letterSpacing: "-0.03em",
                        color: "var(--paper)",
                        margin: 0,
                      }}
                    >
                      Micro-Presentation
                    </h2>
                  </div>
                </div>

                <span
                  style={{
                    fontFamily: "var(--m)",
                    fontSize: "10.5px",
                    fontWeight: 600,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    padding: "6px 12px",
                    borderRadius: "99px",
                    background: "rgba(244, 241, 234, 0.08)",
                    border: "1px solid rgba(244, 241, 234, 0.2)",
                    color: "var(--paper)",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#FFFFFF" }} />
                  Live Simulator
                </span>
              </div>

              <p
                style={{
                  font: "400 14.5px/1.6 var(--b)",
                  color: "rgba(244, 241, 234, 0.75)",
                  margin: "0 0 20px 0",
                }}
              >
                Timed presentation simulator built specifically for college and management admission rounds. Evaluates content depth, vocabulary, speech cadence, facial expressions, and Q&amp;A response.
              </p>

              {/* Editorial Feature Breakdown (index.html .what style) */}
              <ul className="what" style={{ gridTemplateColumns: "1fr 1fr", gap: "14px 20px", margin: "20px 0" }}>
                <li>
                  <b style={{ font: "700 13.5px var(--d)", color: "var(--paper)", letterSpacing: "-0.02em" }}>Topic Generation</b>
                  <span style={{ font: "400 12px/1.45 var(--b)", color: "rgba(244, 241, 234, 0.65)" }}>10 curated management admission topics or AI random pick</span>
                </li>
                <li>
                  <b style={{ font: "700 13.5px var(--d)", color: "var(--paper)", letterSpacing: "-0.02em" }}>Timed Speech Flow</b>
                  <span style={{ font: "400 12px/1.45 var(--b)", color: "rgba(244, 241, 234, 0.65)" }}>Customizable preparation and presentation timers</span>
                </li>
                <li>
                  <b style={{ font: "700 13.5px var(--d)", color: "var(--paper)", letterSpacing: "-0.02em" }}>Multimodal Vision AI</b>
                  <span style={{ font: "400 12px/1.45 var(--b)", color: "rgba(244, 241, 234, 0.65)" }}>MediaPipe 468-point face mesh tracking eye contact &amp; posture</span>
                </li>
                <li>
                  <b style={{ font: "700 13.5px var(--d)", color: "var(--paper)", letterSpacing: "-0.02em" }}>Executive Verdict</b>
                  <span style={{ font: "400 12px/1.45 var(--b)", color: "rgba(244, 241, 234, 0.65)" }}>Comprehensive report scored out of 10 with written feedback</span>
                </li>
              </ul>
            </div>

            {/* Card Action Row */}
            <div className="pt-6 border-t border-white/10 flex items-center justify-between">
              <button
                id="start-micropresentation-btn"
                type="button"
                onClick={handleStartSimulator}
                className="cta"
                style={{
                  background: "var(--paper)",
                  color: "var(--ink)",
                  padding: "0.85em 1.7em",
                  fontSize: "14px",
                  borderRadius: "99px",
                  border: "none",
                  cursor: isTransitioning ? "default" : "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "10px",
                  fontFamily: "var(--b)",
                  fontWeight: 600,
                  transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
                  transform: isTransitioning ? "scale(0.96)" : undefined,
                  opacity: isTransitioning ? 0.85 : 1,
                }}
              >
                <span
                  className="r2"
                  style={{
                    transform: isTransitioning ? "translateY(-50%)" : undefined,
                    transition: "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
                  }}
                >
                  <i>Start simulator</i>
                  <i aria-hidden="true">Starting simulator...</i>
                </span>
                <svg
                  viewBox="0 0 10 10"
                  width="10"
                  height="10"
                  fill="currentColor"
                  style={{
                    transform: isTransitioning ? "translateX(4px)" : "none",
                    transition: "transform 0.3s ease",
                  }}
                >
                  <path d="M2 1l7 4-7 4z" />
                </svg>
              </button>

              <span
                style={{
                  fontFamily: "var(--m)",
                  fontSize: "11px",
                  letterSpacing: "0.06em",
                  color: "var(--paper)",
                }}
              >
                CONTINUE TO CONFIG →
              </span>
            </div>
          </div>

          {/* Card 2: Personal Interview (Disabled & Upcoming) */}
          <div
            id="module-interview"
            aria-disabled="true"
            className="rounded-2xl p-8 relative flex flex-col justify-between opacity-55 select-none"
            style={{
              background: "#0D0E11",
              border: "1px dashed rgba(244, 241, 234, 0.15)",
              cursor: "not-allowed",
            }}
          >
            <div>
              {/* Card Header Row */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/5">
                <div className="flex items-center gap-3">
                  <div
                    style={{
                      width: "44px",
                      height: "44px",
                      borderRadius: "12px",
                      background: "rgba(244, 241, 234, 0.05)",
                      border: "1px solid rgba(244, 241, 234, 0.1)",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="rgba(244, 241, 234, 0.4)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                      <path d="M6 12v5c0 2 3 3 6 3s6-1 6-3v-5" />
                    </svg>
                  </div>
                  <div>
                    <span style={{ fontFamily: "var(--m)", fontSize: "11px", letterSpacing: "0.06em", color: "rgba(244, 241, 234, 0.4)", textTransform: "uppercase" }}>
                      Round 02
                    </span>
                    <h2
                      style={{
                        font: "800 24px/1.1 var(--d)",
                        letterSpacing: "-0.03em",
                        color: "rgba(244, 241, 234, 0.7)",
                        margin: 0,
                      }}
                    >
                      Personal Interview
                    </h2>
                  </div>
                </div>

                <span
                  style={{
                    fontFamily: "var(--m)",
                    fontSize: "10.5px",
                    fontWeight: 600,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    padding: "6px 12px",
                    borderRadius: "99px",
                    background: "rgba(244, 241, 234, 0.05)",
                    border: "1px solid rgba(244, 241, 234, 0.15)",
                    color: "rgba(244, 241, 234, 0.6)",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  Upcoming in the Future
                </span>
              </div>

              <p
                style={{
                  font: "400 14.5px/1.6 var(--b)",
                  color: "rgba(244, 241, 234, 0.5)",
                  margin: "0 0 20px 0",
                }}
              >
                Comprehensive 8-phase personalized admissions interview. Evaluates candidates across past academics, extracurricular achievements, subject knowledge, and current affairs.
              </p>

              {/* Editorial Feature Breakdown */}
              <ul className="what" style={{ gridTemplateColumns: "1fr 1fr", gap: "14px 20px", margin: "20px 0" }}>
                <li>
                  <b style={{ font: "700 13.5px var(--d)", color: "rgba(244, 241, 234, 0.6)", letterSpacing: "-0.02em" }}>8-Step Admission Flow</b>
                  <span style={{ font: "400 12px/1.45 var(--b)", color: "rgba(244, 241, 234, 0.4)" }}>From self-intro to rapid-fire current affairs</span>
                </li>
                <li>
                  <b style={{ font: "700 13.5px var(--d)", color: "rgba(244, 241, 234, 0.6)", letterSpacing: "-0.02em" }}>Marksheet OCR Vision</b>
                  <span style={{ font: "400 12px/1.45 var(--b)", color: "rgba(244, 241, 234, 0.4)" }}>Automatic verification of 10th &amp; 12th scorecards</span>
                </li>
                <li>
                  <b style={{ font: "700 13.5px var(--d)", color: "rgba(244, 241, 234, 0.6)", letterSpacing: "-0.02em" }}>Dynamic Curriculum Q&amp;A</b>
                  <span style={{ font: "400 12px/1.45 var(--b)", color: "rgba(244, 241, 234, 0.4)" }}>Questions generated from your specific syllabus</span>
                </li>
                <li>
                  <b style={{ font: "700 13.5px var(--d)", color: "rgba(244, 241, 234, 0.6)", letterSpacing: "-0.02em" }}>Voice AI Dialogue</b>
                  <span style={{ font: "400 12px/1.45 var(--b)", color: "rgba(244, 241, 234, 0.4)" }}>Two-way natural conversational interview flow</span>
                </li>
              </ul>
            </div>

            {/* Card Action Row */}
            <div className="pt-6 border-t border-white/5 flex items-center justify-between">
              <span
                style={{
                  fontFamily: "var(--b)",
                  fontSize: "13px",
                  color: "rgba(244, 241, 234, 0.45)",
                }}
              >
                Currently in development for next major update
              </span>

              <span
                style={{
                  fontFamily: "var(--m)",
                  fontSize: "11px",
                  letterSpacing: "0.06em",
                  color: "rgba(244, 241, 234, 0.35)",
                }}
              >
                LOCKED
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* Footer System Info */}
      <footer className="w-full max-w-6xl mx-auto px-6 py-6 border-t border-white/10 flex items-center justify-between">
        <span style={{ fontFamily: "var(--m)", fontSize: "11px", color: "rgba(244, 241, 234, 0.4)", letterSpacing: "0.04em" }}>
          GROQ WHISPER-LARGE-V3 • MULTIMODAL VISION AI • MEDIAPIPE FACE TRACKING
        </span>
        <span style={{ fontFamily: "var(--m)", fontSize: "11px", color: "rgba(244, 241, 234, 0.4)", letterSpacing: "0.04em" }}>
          DESIGNED FOR ADMISSION CANDIDATES
        </span>
      </footer>
    </div>
  );
}
