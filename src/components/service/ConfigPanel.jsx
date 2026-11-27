"use client";
import { useState } from "react";
import { TOPICS, getRandomTopic } from "@/lib/topics";
import { TIMER_BOUNDS, TIMER_DEFAULTS } from "@/lib/constants";

const TOPIC_METADATA = {
  1: { category: "AI & AUTOMATION", tag: "Tech" },
  2: { category: "SUSTAINABILITY & ESG", tag: "Climate" },
  3: { category: "VENTURE & ENTERPRISE", tag: "Startups" },
  4: { category: "DIGITAL BEHAVIOR", tag: "Media" },
  5: { category: "CORPORATE GOVERNANCE", tag: "Ethics" },
  6: { category: "EMERGING MARKETS", tag: "Commerce" },
  7: { category: "CLEAN MOBILITY", tag: "Energy" },
  8: { category: "FINTECH & PAYMENTS", tag: "Finance" },
  9: { category: "EXECUTIVE LEADERSHIP", tag: "Diversity" },
  10: { category: "GLOBAL TRADE POLICY", tag: "Economy" },
};

function getCategoryIcon(id) {
  switch (id) {
    case 1:
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <rect x="9" y="9" width="6" height="6" />
          <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 15h3M1 9h3M1 15h3" />
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20" />
        </svg>
      );
    case 3:
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
          <path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
        </svg>
      );
    case 4:
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
          <line x1="12" y1="18" x2="12.01" y2="18" />
        </svg>
      );
    case 5:
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M16 16l3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1zM2 16l3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1zM7 21h10M12 3v18" />
        </svg>
      );
    case 6:
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="9" cy="21" r="1" />
          <circle cx="20" cy="21" r="1" />
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
        </svg>
      );
    case 7:
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      );
    case 8:
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
          <line x1="1" y1="10" x2="23" y2="10" />
        </svg>
      );
    case 9:
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      );
    case 10:
    default:
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
        </svg>
      );
  }
}

export default function ConfigPanel({ onStart, onBack }) {
  const [prepTime, setPrepTime] = useState(TIMER_DEFAULTS.prepTime);
  const [presentTime, setPresentTime] = useState(TIMER_DEFAULTS.presentTime);
  const [selectedTopicId, setSelectedTopicId] = useState(TOPICS[0].id);
  const [randomMode, setRandomMode] = useState(false);
  const [isStarting, setIsStarting] = useState(false);

  const handleTopicSelect = (id) => {
    setRandomMode(false);
    setSelectedTopicId(id);
  };

  const handleRandomToggle = () => {
    setRandomMode(!randomMode);
    if (!randomMode) setSelectedTopicId(null);
  };

  const handleStart = () => {
    let topic;
    if (randomMode) {
      topic = getRandomTopic();
    } else {
      topic = TOPICS.find((t) => t.id === selectedTopicId);
    }

    if (!topic) {
      alert("Please select a topic or enable random mode.");
      return;
    }

    setIsStarting(true);
    setTimeout(() => {
      onStart({ prepTime, presentTime, topic });
    }, 350);
  };

  const activeTopic = TOPICS.find((t) => t.id === selectedTopicId);

  return (
    <div className="w-full min-h-screen bg-[#0E0F12] text-[#F4F1EA] selection:bg-white/10 selection:text-white flex flex-col relative pb-32">
      {/* Top Fixed Header */}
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
          <span>Step 02 / Configure Studio Timers &amp; Topic</span>
        </div>

        {/* Back Link */}
        <button
          type="button"
          onClick={onBack ? onBack : () => (window.location.href = "/")}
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
            cursor: "pointer",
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
            <i>{onBack ? "Change Mode" : "Return to Home"}</i>
            <i aria-hidden="true">{onBack ? "Change Mode" : "Return to Home"}</i>
          </span>
        </button>
      </header>

      {/* Main Form Container - Generous spacing & full vertical scroll */}
      <main className="w-full max-w-5xl mx-auto px-6 pt-8 pb-48 flex-1">
        {/* Clean Editorial Title Section - NO OVERLAP */}
        <div className="mb-10">
          <span
            style={{
              fontFamily: "var(--m)",
              fontSize: "11px",
              letterSpacing: "0.08em",
              color: "rgba(244, 241, 234, 0.7)",
              textTransform: "uppercase",
              display: "block",
              marginBottom: "8px",
            }}
          >
            STUDIO PARAMETERS
          </span>
          <h1
            style={{
              font: "800 clamp(34px, 4vw, 48px)/1 var(--d)",
              letterSpacing: "-0.04em",
              color: "var(--paper)",
              margin: "0 0 12px 0",
            }}
          >
            Configure Your Session.
          </h1>
          <p
            style={{
              font: "500 15px/1.5 var(--b)",
              color: "rgba(244, 241, 234, 0.7)",
              margin: 0,
              maxWidth: "580px",
            }}
          >
            Calibrate your preparation thinking window, live presentation delivery time, and topic focus.
          </p>
        </div>

        {/* ─── SECTION 1: STUDIO TIMERS ─── */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <h2
              style={{
                font: "700 18px/1 var(--d)",
                letterSpacing: "-0.02em",
                color: "var(--paper)",
                margin: 0,
              }}
            >
              Session Durations
            </h2>
            <span style={{ fontFamily: "var(--m)", fontSize: "11px", color: "rgba(244, 241, 234, 0.45)" }}>
              PRESET QUICK-SELECT AVAILABLE
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Preparation Time Deck */}
            <div
              className="rounded-2xl p-6"
              style={{
                background: "#121316",
                border: "1px solid rgba(244, 241, 234, 0.14)",
                boxShadow: "0 12px 30px rgba(0, 0, 0, 0.4)",
              }}
            >
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <div
                    style={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "8px",
                      background: "rgba(244, 241, 234, 0.08)",
                      display: "grid",
                      placeItems: "center",
                      color: "var(--paper)",
                    }}
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                  </div>
                  <div>
                    <h3 style={{ font: "700 15px/1.1 var(--d)", color: "var(--paper)", margin: 0 }}>
                      Preparation Time
                    </h3>
                    <span style={{ font: "400 12px var(--b)", color: "rgba(244, 241, 234, 0.55)" }}>
                      Window to structure your thoughts
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span style={{ font: "800 32px/1 var(--d)", color: "var(--paper)" }}>
                    {prepTime}
                  </span>
                  <span style={{ font: "500 13px var(--m)", color: "rgba(244, 241, 234, 0.6)", marginLeft: "4px" }}>
                    SEC
                  </span>
                </div>
              </div>

              {/* Slider */}
              <div className="my-5">
                <input
                  type="range"
                  id="prep-time-slider"
                  min={TIMER_BOUNDS.min}
                  max={TIMER_BOUNDS.max}
                  value={prepTime}
                  onChange={(e) => setPrepTime(Number(e.target.value))}
                  className="w-full cursor-pointer"
                />
                <div className="flex justify-between mt-2" style={{ font: "500 11px var(--m)", color: "rgba(244, 241, 234, 0.4)" }}>
                  <span>{TIMER_BOUNDS.min}s MIN</span>
                  <span>{TIMER_BOUNDS.max}s MAX</span>
                </div>
              </div>

              {/* Preset Buttons */}
              <div className="flex items-center gap-2 pt-3 border-t border-white/5">
                <span style={{ font: "500 11px var(--m)", color: "rgba(244, 241, 234, 0.4)" }}>PRESETS:</span>
                {[30, 60, 90, 120].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setPrepTime(t)}
                    style={{
                      fontFamily: "var(--m)",
                      fontSize: "11px",
                      padding: "4px 10px",
                      borderRadius: "6px",
                      background: prepTime === t ? "var(--paper)" : "rgba(244, 241, 234, 0.08)",
                      color: prepTime === t ? "var(--ink)" : "rgba(244, 241, 234, 0.8)",
                      fontWeight: prepTime === t ? 700 : 400,
                      border: "none",
                      cursor: "pointer",
                      transition: "all 0.2s",
                    }}
                  >
                    {t}s
                  </button>
                ))}
              </div>
            </div>

            {/* Presentation Time Deck */}
            <div
              className="rounded-2xl p-6"
              style={{
                background: "#121316",
                border: "1px solid rgba(244, 241, 234, 0.14)",
                boxShadow: "0 12px 30px rgba(0, 0, 0, 0.4)",
              }}
            >
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <div
                    style={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "8px",
                      background: "rgba(244, 241, 234, 0.08)",
                      display: "grid",
                      placeItems: "center",
                      color: "var(--paper)",
                    }}
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="9" y="2" width="6" height="12" rx="3" />
                      <path d="M5 10a7 7 0 0 0 14 0" />
                      <line x1="12" y1="19" x2="12" y2="22" />
                    </svg>
                  </div>
                  <div>
                    <h3 style={{ font: "700 15px/1.1 var(--d)", color: "var(--paper)", margin: 0 }}>
                      Presentation Time
                    </h3>
                    <span style={{ font: "400 12px var(--b)", color: "rgba(244, 241, 234, 0.55)" }}>
                      Live evaluated speaking duration
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span style={{ font: "800 32px/1 var(--d)", color: "var(--paper)" }}>
                    {presentTime}
                  </span>
                  <span style={{ font: "500 13px var(--m)", color: "rgba(244, 241, 234, 0.6)", marginLeft: "4px" }}>
                    SEC
                  </span>
                </div>
              </div>

              {/* Slider */}
              <div className="my-5">
                <input
                  type="range"
                  id="present-time-slider"
                  min={TIMER_BOUNDS.min}
                  max={TIMER_BOUNDS.max}
                  value={presentTime}
                  onChange={(e) => setPresentTime(Number(e.target.value))}
                  className="w-full cursor-pointer"
                />
                <div className="flex justify-between mt-2" style={{ font: "500 11px var(--m)", color: "rgba(244, 241, 234, 0.4)" }}>
                  <span>{TIMER_BOUNDS.min}s MIN</span>
                  <span>{TIMER_BOUNDS.max}s MAX</span>
                </div>
              </div>

              {/* Preset Buttons */}
              <div className="flex items-center gap-2 pt-3 border-t border-white/5">
                <span style={{ font: "500 11px var(--m)", color: "rgba(244, 241, 234, 0.4)" }}>PRESETS:</span>
                {[30, 60, 90, 120].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setPresentTime(t)}
                    style={{
                      fontFamily: "var(--m)",
                      fontSize: "11px",
                      padding: "4px 10px",
                      borderRadius: "6px",
                      background: presentTime === t ? "var(--paper)" : "rgba(244, 241, 234, 0.08)",
                      color: presentTime === t ? "var(--ink)" : "rgba(244, 241, 234, 0.8)",
                      border: "none",
                      cursor: "pointer",
                      transition: "all 0.2s",
                      fontWeight: presentTime === t ? 700 : 400,
                    }}
                  >
                    {t}s
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ─── SECTION 2: TOPIC SELECTION ─── */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2
                style={{
                  font: "700 18px/1 var(--d)",
                  letterSpacing: "-0.02em",
                  color: "var(--paper)",
                  margin: 0,
                }}
              >
                Select Presentation Topic
              </h2>
              <span style={{ font: "400 12.5px var(--b)", color: "rgba(244, 241, 234, 0.6)" }}>
                Curated specifically for Indian Management &amp; University interviews
              </span>
            </div>

            <button
              type="button"
              id="random-topic-btn"
              onClick={handleRandomToggle}
              style={{
                fontFamily: "var(--m)",
                fontSize: "11px",
                letterSpacing: "0.04em",
                textTransform: "uppercase",
                padding: "8px 16px",
                borderRadius: "99px",
                background: randomMode ? "var(--paper)" : "rgba(244, 241, 234, 0.08)",
                color: randomMode ? "var(--ink)" : "rgba(244, 241, 234, 0.8)",
                border: randomMode ? "1px solid var(--paper)" : "1px solid rgba(244, 241, 234, 0.15)",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                transition: "all 0.3s",
                fontWeight: randomMode ? 700 : 500,
              }}
            >
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="2" width="20" height="20" rx="5" />
                <circle cx="8" cy="8" r="1.5" fill="currentColor" />
                <circle cx="16" cy="16" r="1.5" fill="currentColor" />
                <circle cx="12" cy="12" r="1.5" fill="currentColor" />
              </svg>
              {randomMode ? "AI Surprise Mode Active" : "Let AI Pick Random Topic"}
            </button>
          </div>

          {/* Topics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {TOPICS.map((topic) => {
              const isSelected = !randomMode && selectedTopicId === topic.id;
              const meta = TOPIC_METADATA[topic.id] || { category: "GENERAL", tag: "Topic" };
              return (
                <div
                  key={topic.id}
                  id={`topic-${topic.id}`}
                  onClick={() => handleTopicSelect(topic.id)}
                  className="rounded-xl p-5 cursor-pointer transition-all duration-200 relative flex flex-col justify-between"
                  style={{
                    background: isSelected ? "#181B22" : "#121316",
                    border: isSelected
                      ? "1.5px solid rgba(244, 241, 234, 0.65)"
                      : "1px solid rgba(244, 241, 234, 0.1)",
                    boxShadow: isSelected
                      ? "0 0 24px rgba(244, 241, 234, 0.08)"
                      : "0 4px 16px rgba(0, 0, 0, 0.2)",
                    opacity: randomMode ? 0.45 : 1,
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected && !randomMode) {
                      e.currentTarget.style.borderColor = "rgba(244, 241, 234, 0.3)";
                      e.currentTarget.style.transform = "translateY(-2px)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected && !randomMode) {
                      e.currentTarget.style.borderColor = "rgba(244, 241, 234, 0.1)";
                      e.currentTarget.style.transform = "translateY(0)";
                    }
                  }}
                >
                  <div>
                    {/* Category pill & check indicator */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span style={{ color: isSelected ? "var(--paper)" : "rgba(244, 241, 234, 0.6)" }}>
                          {getCategoryIcon(topic.id)}
                        </span>
                        <span
                          style={{
                            fontFamily: "var(--m)",
                            fontSize: "10px",
                            letterSpacing: "0.06em",
                            textTransform: "uppercase",
                            color: isSelected ? "var(--paper)" : "rgba(244, 241, 234, 0.55)",
                          }}
                        >
                          {meta.category}
                        </span>
                      </div>

                      {isSelected && (
                        <span
                          style={{
                            fontFamily: "var(--m)",
                            fontSize: "10px",
                            padding: "2px 8px",
                            borderRadius: "99px",
                            background: "rgba(244, 241, 234, 0.12)",
                            color: "var(--paper)",
                            border: "1px solid rgba(244, 241, 234, 0.25)",
                            fontWeight: 700,
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                          }}
                        >
                          <span>SELECTED</span>
                          <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="2 6 5 9 10 3" />
                          </svg>
                        </span>
                      )}
                    </div>

                    <h3
                      style={{
                        font: "700 16px/1.25 var(--d)",
                        letterSpacing: "-0.02em",
                        color: "var(--paper)",
                        margin: "0 0 8px 0",
                      }}
                    >
                      {topic.title}
                    </h3>

                    <p
                      style={{
                        font: "400 12.5px/1.5 var(--b)",
                        color: "rgba(244, 241, 234, 0.68)",
                        margin: 0,
                      }}
                    >
                      {topic.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* ─── FIXED LUXURY BOTTOM LAUNCH DECK ─── */}
      {/* Guarantees the launch CTA is ALWAYS visible and reachable on any viewport! */}
      <aside
        style={{
          position: "fixed",
          bottom: "20px",
          left: "50%",
          transform: "translateX(-50%)",
          width: "calc(100% - 48px)",
          maxWidth: "1000px",
          zIndex: 40,
          background: "rgba(18, 19, 22, 0.92)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: "1px solid rgba(244, 241, 234, 0.18)",
          borderRadius: "99px",
          padding: "12px 24px",
          boxShadow: "0 20px 50px -10px rgba(0, 0, 0, 0.7)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div className="flex items-center gap-3 overflow-hidden">
          <div
            style={{
              width: "10px",
              height: "10px",
              borderRadius: "50%",
              background: "#FFFFFF",
              animation: "pu 1.4s infinite",
              flexShrink: 0,
            }}
          />
          <div className="truncate">
            <span
              style={{
                fontFamily: "var(--m)",
                fontSize: "10.5px",
                letterSpacing: "0.06em",
                color: "rgba(244, 241, 234, 0.75)",
                textTransform: "uppercase",
                display: "block",
              }}
            >
              ROUND READY • {prepTime}S PREPARATION • {presentTime}S PRESENTATION
            </span>
            <span
              style={{
                fontFamily: "var(--d)",
                fontSize: "14px",
                fontWeight: 700,
                color: "var(--paper)",
              }}
              className="truncate"
            >
              {randomMode ? "AI Surprise Topic (Revealed on Start)" : activeTopic?.title}
            </span>
          </div>
        </div>

        <button
          id="start-round-btn"
          type="button"
          onClick={handleStart}
          disabled={isStarting}
          className="cta"
          style={{
            background: "var(--paper)",
            color: "var(--ink)",
            borderRadius: "99px",
            padding: "10px 24px",
            fontSize: "14px",
            fontWeight: 700,
            border: "none",
            cursor: isStarting ? "default" : "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: "10px",
            flexShrink: 0,
            boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
            opacity: isStarting ? 0.85 : 1,
            transform: isStarting ? "scale(0.97)" : undefined,
            transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          <span
            className="r2"
            style={{
              transform: isStarting ? "translateY(-50%)" : undefined,
              transition: "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          >
            <i>Start Simulator Round</i>
            <i aria-hidden="true">Launching Studio...</i>
          </span>
          <svg
            viewBox="0 0 10 10"
            width="10"
            height="10"
            fill="currentColor"
            style={{
              transform: isStarting ? "translateX(4px)" : "none",
              transition: "transform 0.3s ease",
            }}
          >
            <path d="M2 1l7 4-7 4z" />
          </svg>
        </button>
      </aside>
    </div>
  );
}
