"use client";
import { useEffect, useRef, forwardRef, useImperativeHandle } from "react";

const CameraFeed = forwardRef(function CameraFeed(
  { isActive, stream, isWarning, isRecording, currentExpression },
  ref
) {
  const videoRef = useRef(null);
  const internalStreamRef = useRef(null);

  // Expose the video element for external frame capture or inspection
  useImperativeHandle(ref, () => ({
    getVideoElement: () => videoRef.current,
  }));

  // Bind passed stream or initialize internally
  useEffect(() => {
    if (stream && videoRef.current) {
      if (videoRef.current.srcObject !== stream) {
        videoRef.current.srcObject = stream;
      }
      return;
    }

    if (isActive && !stream) {
      let isMounted = true;
      navigator.mediaDevices
        ?.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: "user",
          },
          audio: true,
        })
        .then((s) => {
          if (isMounted) {
            internalStreamRef.current = s;
            if (videoRef.current) {
              videoRef.current.srcObject = s;
            }
          } else {
            s.getTracks().forEach((t) => t.stop());
          }
        })
        .catch((err) => {
          console.error("Camera access error:", err);
        });

      return () => {
        isMounted = false;
        if (internalStreamRef.current) {
          internalStreamRef.current.getTracks().forEach((track) => track.stop());
          internalStreamRef.current = null;
        }
      };
    }
  }, [isActive, stream]);

  return (
    <div
      className="relative rounded-2xl overflow-hidden shadow-2xl transition-all duration-300"
      id="camera-feed"
      style={{
        background: "#08090B",
        border: isWarning
          ? "2px solid rgba(244, 241, 234, 0.5)"
          : "1px solid rgba(244, 241, 234, 0.15)",
        boxShadow: isWarning
          ? "0 0 30px rgba(255, 255, 255, 0.15)"
          : "0 16px 40px rgba(0, 0, 0, 0.6)",
      }}
    >
      {/* Video element */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="w-full aspect-video bg-black camera-mirror object-cover"
      />

      {/* Multimodal AI active badge */}
      {isActive && (
        <div
          className="absolute top-3 left-3 flex items-center gap-2 px-3 py-1.5 rounded-full backdrop-blur-md"
          style={{
            background: "rgba(14, 15, 18, 0.85)",
            border: "1px solid rgba(244, 241, 234, 0.15)",
            fontFamily: "var(--m)",
            fontSize: "11px",
            color: "var(--paper)",
          }}
        >
          <span className="w-2 h-2 rounded-full bg-white animate-ping" />
          <span>AI MULTIMODAL VISION</span>
        </div>
      )}

      {/* Recording / Live indicator */}
      {isActive && (
        <div
          className="absolute top-3 right-3 flex items-center gap-2 px-3 py-1.5 rounded-full backdrop-blur-md"
          style={{
            background: "rgba(14, 15, 18, 0.85)",
            border: "1px solid rgba(244, 241, 234, 0.2)",
            fontFamily: "var(--m)",
          }}
        >
          <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
          <span
            className="text-[11px] font-bold tracking-wider uppercase"
            style={{ color: "var(--paper)" }}
          >
            {isRecording ? "REC" : "LIVE"}
          </span>
        </div>
      )}

      {/* MediaPipe Real-Time Facial/Posture Feedback */}
      {isActive && currentExpression && (
        <div
          className="absolute bottom-3 left-3 flex items-center gap-2 px-3 py-1.5 rounded-full backdrop-blur-md text-xs shadow-lg"
          style={{
            background: "rgba(14, 15, 18, 0.85)",
            border: "1px solid rgba(244, 241, 234, 0.15)",
            color: "var(--paper)",
            fontFamily: "var(--b)",
          }}
        >
          <span className="w-2 h-2 rounded-full bg-white animate-pulse shrink-0" />
          <span className="font-medium">{currentExpression.label}</span>
          {currentExpression.tip && (
            <span style={{ color: "rgba(244, 241, 234, 0.6)" }} className="text-[11px]">
              • {currentExpression.tip}
            </span>
          )}
        </div>
      )}
    </div>
  );
});

export default CameraFeed;
