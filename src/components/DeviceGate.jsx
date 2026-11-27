"use client";

import { useSyncExternalStore, useState, useEffect } from "react";

function subscribe(callback) {
  window.addEventListener("resize", callback);
  window.addEventListener("orientationchange", callback);
  return () => {
    window.removeEventListener("resize", callback);
    window.removeEventListener("orientationchange", callback);
  };
}

function getSnapshot() {
  if (typeof window === "undefined") return false;
  // Laptop dimensions require minimum 1024px width and non-mobile environment
  const isTooNarrow = window.innerWidth < 1024;
  const isTouchOnly =
    window.matchMedia("(pointer:coarse)").matches &&
    !window.matchMedia("(any-pointer:fine)").matches;
  return isTooNarrow || isTouchOnly;
}

function getServerSnapshot() {
  return false;
}

export default function DeviceGate({ children }) {
  const isBlocked = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  if (!mounted) {
    return <div style={{ opacity: 0 }}>{children}</div>;
  }

  if (isBlocked) {
    return (
      <div
        id="gate"
        role="alert"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 999999,
          background: "#0E0F12",
          color: "#F4F1EA",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "flex-start",
          padding: "0 10vw",
          fontFamily: 'var(--b, "Instrument Sans", sans-serif)',
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            maxWidth: "680px",
            display: "flex",
            flexDirection: "column",
            gap: "24px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <span
              className="brand"
              style={{
                font: '800 28px/1 var(--d, "Bricolage Grotesque", sans-serif)',
                letterSpacing: "-.05em",
                color: "#F4F1EA",
              }}
            >
              AI Simulator
            </span>
            <span
              style={{
                fontFamily: 'var(--m, "DM Mono", monospace)',
                fontSize: "10px",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                padding: "4px 10px",
                borderRadius: "99px",
                background: "rgba(244, 241, 234, 0.08)",
                border: "1px solid rgba(244, 241, 234, 0.2)",
                color: "#F4F1EA",
              }}
            >
              Laptop Only
            </span>
          </div>

          <h2
            style={{
              margin: 0,
              font: '800 clamp(48px, 9vw, 90px)/0.95 var(--d, "Bricolage Grotesque", sans-serif)',
              letterSpacing: "-.05em",
              color: "#F4F1EA",
            }}
          >
            Laptop required.
          </h2>

          <p
            style={{
              margin: 0,
              maxWidth: "46ch",
              font: '500 18px/1.5 var(--b, "Instrument Sans", sans-serif)',
              color: "rgba(244, 241, 234, 0.8)",
            }}
          >
            The AI Simulator 3D scroll experience and live presentation studio
            are built exclusively for laptop and desktop screens. Please open this
            page on a laptop or desktop computer.
          </p>

          <div
            style={{
              marginTop: "8px",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              fontFamily: 'var(--m, "DM Mono", monospace)',
              fontSize: "12px",
              color: "rgba(244, 241, 234, 0.5)",
              borderTop: "1px solid rgba(244, 241, 234, 0.15)",
              paddingTop: "16px",
            }}
          >
            <span>MINIMUM RESOLUTION: 1024px WIDTH • KEYBOARD &amp; MOUSE WORKSTATION</span>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
