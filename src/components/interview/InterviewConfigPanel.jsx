"use client";
import { useState } from "react";
import {
  BOARD_OPTIONS_10TH,
  BOARD_OPTIONS_12TH,
  ECA_RESULT_OPTIONS,
} from "@/lib/interviewConstants";

export default function InterviewConfigPanel({ onStart, onBack }) {
  const [board10th, setBoard10th] = useState("");
  const [marks10th, setMarks10th] = useState("");
  const [board12th, setBoard12th] = useState("");
  const [marks12th, setMarks12th] = useState("");
  const [uploadedFile, setUploadedFile] = useState(null);
  const [ecaRows, setEcaRows] = useState([
    { eventName: "", result: "" },
  ]);
  const [errors, setErrors] = useState({});

  const addEcaRow = () => {
    setEcaRows([...ecaRows, { eventName: "", result: "" }]);
  };

  const removeEcaRow = (index) => {
    if (ecaRows.length <= 1) return;
    setEcaRows(ecaRows.filter((_, i) => i !== index));
  };

  const updateEcaRow = (index, field, value) => {
    const updated = [...ecaRows];
    updated[index][field] = value;
    setEcaRows(updated);
  };

  const [marksCardBase64, setMarksCardBase64] = useState(null);

  const resizeImage = (file, maxDim = 1024) => {
    return new Promise((resolve) => {
      if (!file.type.startsWith("image/")) {
        resolve(null);
        return;
      }
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
        URL.revokeObjectURL(url);
        resolve(dataUrl);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(null);
      };
      img.src = url;
    });
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert("File size must be under 10MB");
      return;
    }

    setUploadedFile(file);

    if (file.type.startsWith("image/")) {
      const resized = await resizeImage(file, 1024);
      if (resized) {
        setMarksCardBase64(resized);
      }
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        setMarksCardBase64(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!board10th) newErrors.board10th = "Please select 10th board";
    if (!marks10th) {
      newErrors.marks10th = "Please enter 10th marks";
    } else {
      const val = parseFloat(marks10th);
      if (isNaN(val) || val < 0 || val > 100) {
        newErrors.marks10th = "Marks must be between 0 and 100";
      }
    }

    if (!board12th) newErrors.board12th = "Please select 12th board";
    if (!marks12th) {
      newErrors.marks12th = "Please enter 12th marks";
    } else {
      const val = parseFloat(marks12th);
      if (isNaN(val) || val < 0 || val > 100) {
        newErrors.marks12th = "Marks must be between 0 and 100";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleStart = () => {
    if (!validate()) return;

    const validEcaList = ecaRows.filter(
      (r) => r.eventName.trim() !== "" || r.result !== ""
    );

    const sessionConfig = {
      academicData: {
        board10th,
        marks10th: parseFloat(marks10th),
        board12th,
        marks12th: parseFloat(marks12th),
        marksCardFile: uploadedFile ? uploadedFile.name : null,
        marksCardBase64,
      },
      ecaList: validEcaList,
    };

    onStart(sessionConfig);
  };

  const inputClass =
    "w-full px-3.5 py-2.5 rounded-xl text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-white/30";
  const selectClass =
    "w-full px-3.5 py-2.5 rounded-xl text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-white/30";
  const labelClass =
    "block text-xs font-semibold uppercase tracking-wider mb-1.5";
  const errorClass = "text-xs text-neutral-400 mt-1";

  return (
    <div className="w-full min-h-screen flex items-center justify-center px-4 py-12 bg-[#0E0F12] text-[#F4F1EA] relative pb-32">
      <div className="max-w-2xl w-full">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={onBack}
            className="navgo mb-6"
          >
            <span className="ico">
              <svg viewBox="0 0 12 12" aria-hidden="true" style={{ transform: "rotate(180deg)" }}>
                <path d="M2 6h8M6.5 2.5L10 6 6.5 9.5" />
              </svg>
            </span>
            <span className="r2">
              <i>Back to modules</i>
              <i aria-hidden="true">Back to modules</i>
            </span>
          </button>

          <h1 className="h mb-2" style={{ fontSize: "max(28px, calc(var(--u) * 3))" }}>
            Personal Interview Setup
          </h1>
          <p className="lead" style={{ color: "rgba(244, 241, 234, 0.7)" }}>
            Fill in your academic details and extracurricular activities. This
            information will be used by the AI interviewer.
          </p>
        </div>

        {/* Form */}
        <div className="space-y-6">
          {/* 10th Standard */}
          <div
            className="rounded-2xl p-6"
            style={{
              background: "#15171C",
              border: "1px solid rgba(244, 241, 234, 0.12)",
            }}
          >
            <h2
              className="text-sm font-bold mb-4 flex items-center gap-2"
              style={{ font: "700 16px var(--d)", color: "var(--paper)" }}
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: "var(--paper)" }}>
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
              10th Standard Academics
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="board-10th" className={labelClass} style={{ color: "rgba(244, 241, 234, 0.7)", fontFamily: "var(--m)" }}>
                  Board
                </label>
                <select
                  id="board-10th"
                  value={board10th}
                  onChange={(e) => setBoard10th(e.target.value)}
                  className={selectClass}
                  style={{
                    background: "#121418",
                    color: "var(--paper)",
                    border: "1px solid rgba(244, 241, 234, 0.15)",
                  }}
                >
                  <option value="">Select Board</option>
                  {BOARD_OPTIONS_10TH.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                {errors.board10th && (
                  <p className={errorClass}>{errors.board10th}</p>
                )}
              </div>
              <div>
                <label htmlFor="marks-10th" className={labelClass} style={{ color: "rgba(244, 241, 234, 0.7)", fontFamily: "var(--m)" }}>
                  Marks / Percentage
                </label>
                <input
                  id="marks-10th"
                  type="number"
                  min="0"
                  max="100"
                  placeholder="e.g. 85"
                  value={marks10th}
                  onChange={(e) => setMarks10th(e.target.value)}
                  className={inputClass}
                  style={{
                    background: "#121418",
                    color: "var(--paper)",
                    border: "1px solid rgba(244, 241, 234, 0.15)",
                  }}
                />
                {errors.marks10th && (
                  <p className={errorClass}>{errors.marks10th}</p>
                )}
              </div>
            </div>
          </div>

          {/* 12th Standard */}
          <div
            className="rounded-2xl p-6"
            style={{
              background: "#15171C",
              border: "1px solid rgba(244, 241, 234, 0.12)",
            }}
          >
            <h2
              className="text-sm font-bold mb-4 flex items-center gap-2"
              style={{ font: "700 16px var(--d)", color: "var(--paper)" }}
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: "var(--paper)" }}>
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
              12th Standard Academics
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label htmlFor="board-12th" className={labelClass} style={{ color: "rgba(244, 241, 234, 0.7)", fontFamily: "var(--m)" }}>
                  Board
                </label>
                <select
                  id="board-12th"
                  value={board12th}
                  onChange={(e) => setBoard12th(e.target.value)}
                  className={selectClass}
                  style={{
                    background: "#121418",
                    color: "var(--paper)",
                    border: "1px solid rgba(244, 241, 234, 0.15)",
                  }}
                >
                  <option value="">Select Board</option>
                  {BOARD_OPTIONS_12TH.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                {errors.board12th && (
                  <p className={errorClass}>{errors.board12th}</p>
                )}
              </div>
              <div>
                <label htmlFor="marks-12th" className={labelClass} style={{ color: "rgba(244, 241, 234, 0.7)", fontFamily: "var(--m)" }}>
                  Marks / Percentage
                </label>
                <input
                  id="marks-12th"
                  type="number"
                  min="0"
                  max="100"
                  placeholder="e.g. 78"
                  value={marks12th}
                  onChange={(e) => setMarks12th(e.target.value)}
                  className={inputClass}
                  style={{
                    background: "#121418",
                    color: "var(--paper)",
                    border: "1px solid rgba(244, 241, 234, 0.15)",
                  }}
                />
                {errors.marks12th && (
                  <p className={errorClass}>{errors.marks12th}</p>
                )}
              </div>
            </div>

            {/* File Upload */}
            <div>
              <label htmlFor="marks-card-upload" className={labelClass} style={{ color: "rgba(244, 241, 234, 0.7)", fontFamily: "var(--m)" }}>
                Upload 12th Marks Card (optional)
              </label>
              <div
                className="file-upload rounded-xl p-4 text-center cursor-pointer relative"
                style={{
                  background: "#121418",
                  border: "1px dashed rgba(244, 241, 234, 0.2)",
                }}
              >
                <input
                  id="marks-card-upload"
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                {uploadedFile ? (
                  <div className="flex items-center justify-center gap-2">
                    <span style={{ color: "var(--paper)" }}>✓</span>
                    <span className="text-sm truncate max-w-[200px]" style={{ color: "var(--paper)" }}>
                      {uploadedFile.name}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setUploadedFile(null);
                      }}
                      className="text-xs text-neutral-400 hover:text-white ml-2 transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div>
                    <div className="mb-2 flex justify-center text-[rgba(244,241,234,0.4)]">
                      <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                        <line x1="12" y1="18" x2="12" y2="12" />
                        <line x1="9" y1="15" x2="12" y2="12" />
                        <line x1="15" y1="15" x2="12" y2="12" />
                      </svg>
                    </div>
                    <p className="text-xs" style={{ color: "rgba(244, 241, 234, 0.5)" }}>
                      Drop file here or click to upload (Images / PDF)
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Extracurricular Activities */}
          <div
            className="rounded-2xl p-6"
            style={{
              background: "#15171C",
              border: "1px solid rgba(244, 241, 234, 0.12)",
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <h2
                className="text-sm font-bold flex items-center gap-2"
                style={{ font: "700 16px var(--d)", color: "var(--paper)" }}
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: "var(--paper)" }}>
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
                Extracurricular Activities
              </h2>
              <button
                id="add-eca-btn"
                type="button"
                onClick={addEcaRow}
                className="px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors"
                style={{
                  background: "rgba(244, 241, 234, 0.1)",
                  border: "1px solid rgba(244, 241, 234, 0.2)",
                  color: "var(--paper)",
                  fontFamily: "var(--m)",
                }}
              >
                + ADD ACTIVITY
              </button>
            </div>

            <div className="space-y-3">
              {ecaRows.map((row, index) => (
                <div
                  key={index}
                  className="eca-row flex items-start gap-3"
                >
                  <div className="flex-1">
                    <input
                      type="text"
                      placeholder="Event Name (e.g. Debate Club, Sports Meet)"
                      value={row.eventName}
                      onChange={(e) =>
                        updateEcaRow(index, "eventName", e.target.value)
                      }
                      className={inputClass}
                      style={{
                        background: "#121418",
                        color: "var(--paper)",
                        border: "1px solid rgba(244, 241, 234, 0.15)",
                      }}
                    />
                  </div>
                  <div className="w-36">
                    <select
                      value={row.result}
                      onChange={(e) =>
                        updateEcaRow(index, "result", e.target.value)
                      }
                      className={selectClass}
                      style={{
                        background: "#121418",
                        color: "var(--paper)",
                        border: "1px solid rgba(244, 241, 234, 0.15)",
                      }}
                    >
                      <option value="">Result</option>
                      {ECA_RESULT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  {ecaRows.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeEcaRow(index)}
                      className="mt-2 text-neutral-400 hover:text-white transition-colors text-sm cursor-pointer"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Start Button */}
          <div>
            <button
              id="start-interview-btn"
              onClick={handleStart}
              className="cta big w-full"
              style={{ justifyContent: "center" }}
            >
              <span className="r2">
                <i>Start Personal Interview Round</i>
                <i aria-hidden="true">Start Personal Interview Round</i>
              </span>
              <svg viewBox="0 0 10 10" aria-hidden="true">
                <path d="M2 1l7 4-7 4z" />
              </svg>
            </button>
            <p
              className="text-center mt-3 text-xs"
              style={{ fontFamily: "var(--m)", color: "rgba(244, 241, 234, 0.5)" }}
            >
              CAMERA AND MICROPHONE ACCESS WILL BE REQUESTED
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
