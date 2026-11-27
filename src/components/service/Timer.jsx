"use client";

export default function Timer({ timeRemaining, totalTime, phase }) {
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const progress = totalTime > 0 ? timeRemaining / totalTime : 0;
  const dashOffset = circumference * (1 - progress);

  // Pure luxury monochrome palette: pristine paper ivory ring
  const strokeColor = "#F4F1EA";

  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;
  const display = `${minutes}:${seconds.toString().padStart(2, "0")}`;

  return (
    <div className="flex flex-col items-center" id="timer-display">
      <div className="relative w-48 h-48">
        <svg className="w-48 h-48 -rotate-90" viewBox="0 0 200 200">
          {/* Background circle */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="rgba(244, 241, 234, 0.1)"
            strokeWidth="8"
          />
          {/* Progress circle */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="timer-circle"
            style={{ filter: `drop-shadow(0 0 10px ${strokeColor}60)` }}
          />
        </svg>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="text-4xl font-bold"
            style={{
              fontFamily: "var(--m)",
              color: strokeColor,
              letterSpacing: "-0.03em",
            }}
          >
            {display}
          </span>
          <span
            className="text-[11px] uppercase tracking-wider mt-1"
            style={{
              fontFamily: "var(--m)",
              color: "rgba(244, 241, 234, 0.6)",
            }}
          >
            {phase}
          </span>
        </div>
      </div>

      {/* Danger pulse when < 10 seconds */}
      {timeRemaining > 0 && timeRemaining <= 10 && (
        <div
          className="mt-3 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-2"
          style={{
            background: "rgba(244, 241, 234, 0.08)",
            border: "1px solid rgba(244, 241, 234, 0.25)",
            color: "var(--paper)",
            fontFamily: "var(--m)",
          }}
        >
          <span className="w-2 h-2 rounded-full bg-white animate-ping" />
          <span>TIME RUNNING OUT</span>
        </div>
      )}
    </div>
  );
}
