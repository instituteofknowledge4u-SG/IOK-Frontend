import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, X, Trash2, Check, Sparkles } from "lucide-react";

const QUICK_PRESETS = [
  { label: "10-12", start: "10:00", end: "12:00", hint: "10 AM – 12 PM" },
  { label: "12-2", start: "12:00", end: "14:00", hint: "12 PM – 2 PM" },
  { label: "2-4", start: "14:00", end: "16:00", hint: "2 PM – 4 PM" },
  { label: "3-6", start: "15:00", end: "18:00", hint: "3 PM – 6 PM" },
  { label: "6-8", start: "18:00", end: "20:00", hint: "6 PM – 8 PM" },
];

// Converts "14:00" -> "2", "14:30" -> "2:30", "10:00" -> "10"
export const formatCompactHour = (time24) => {
  if (!time24) return "";
  const [hStr, mStr] = time24.split(":");
  const h24 = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return m === 0 ? `${h12}` : `${h12}:${String(m).padStart(2, "0")}`;
};

// Converts "14:30" -> "2:30 PM"
export const formatDisplay12h = (time24) => {
  if (!time24) return "";
  const [hStr, mStr] = time24.split(":");
  const h24 = parseInt(hStr, 10);
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${mStr} ${period}`;
};

export const buildSlotString = (start, end) =>
  `${formatCompactHour(start)}-${formatCompactHour(end)}`;

const getDurationLabel = (start, end) => {
  if (!start || !end) return "";
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  let diff = eh * 60 + em - (sh * 60 + sm);
  if (diff <= 0) diff += 24 * 60; // Handles overnight / wrap-around spans
  const hrs = Math.floor(diff / 60);
  const mins = diff % 60;
  if (hrs && mins) return `${hrs}h ${mins}m`;
  if (hrs) return `${hrs}h`;
  return `${mins}m`;
};

export const TimeSlotModal = ({
  isOpen,
  roomNumber,
  dateDisplay,
  initialSlot, // null when adding, { id, start, end, label } when editing
  onClose,
  onSave,
  onDelete,
}) => {
  const [start, setStart] = useState("10:00");
  const [end, setEnd] = useState("12:00");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setStart(initialSlot?.start || "10:00");
    setEnd(initialSlot?.end || "12:00");
    setError("");
  }, [isOpen, initialSlot]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!start || !end) {
      setError("Please select both a start time and an end time.");
      return;
    }
    if (start === end) {
      setError("Start time and end time cannot be the same.");
      return;
    }
    onSave({
      id: initialSlot?.id || `slot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      start,
      end,
      label: buildSlotString(start, end),
    });
  };

  const previewLabel = start && end ? buildSlotString(start, end) : "--";
  const duration = start && end && start !== end ? getDurationLabel(start, end) : "";

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="slot-modal-title"
          className="fixed inset-0 z-[110] flex items-center justify-center p-4"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="relative w-full max-w-md rounded-2xl bg-card border border-border shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted/20">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center">
                  <Clock size={18} />
                </div>
                <div>
                  <h3
                    id="slot-modal-title"
                    className="font-display text-base font-semibold text-foreground"
                  >
                    {initialSlot ? "Edit Time Slot" : "Add Time Slot"}
                  </h3>
                  <p className="font-mono-meta text-[11px] text-muted-foreground">
                    Room {roomNumber} · {dateDisplay}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close time picker"
                className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Live Slot Preview Banner */}
              <div className="rounded-xl bg-primary/[0.06] border border-primary/20 p-4 flex items-center justify-between">
                <div>
                  <span className="font-mono-meta text-[10px] uppercase tracking-widest text-primary">
                    Slot Value
                  </span>
                  <p className="font-display text-2xl font-semibold text-foreground leading-tight mt-0.5">
                    {previewLabel}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {formatDisplay12h(start)} — {formatDisplay12h(end)}
                  </p>
                </div>
                {duration && (
                  <span className="px-3 py-1 rounded-full bg-card border border-border font-mono-meta text-xs text-foreground shadow-xs">
                    {duration}
                  </span>
                )}
              </div>

              {/* Start & End Time Pickers */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="slot-start-time"
                    className="block text-xs font-medium text-foreground"
                  >
                    Start Time
                  </label>
                  <input
                    id="slot-start-time"
                    type="time"
                    value={start}
                    onChange={(e) => {
                      setStart(e.target.value);
                      setError("");
                    }}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm font-mono-meta text-foreground focus:border-ring"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="slot-end-time"
                    className="block text-xs font-medium text-foreground"
                  >
                    End Time
                  </label>
                  <input
                    id="slot-end-time"
                    type="time"
                    value={end}
                    onChange={(e) => {
                      setEnd(e.target.value);
                      setError("");
                    }}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm font-mono-meta text-foreground focus:border-ring"
                  />
                </div>
              </div>

              {/* Quick Presets */}
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-meta uppercase tracking-wider text-muted-foreground">
                  <Sparkles size={12} className="text-primary" />
                  Quick Presets
                </span>
                <div className="flex flex-wrap gap-2">
                  {QUICK_PRESETS.map((preset) => {
                    const isPicked =
                      start === preset.start && end === preset.end;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setStart(preset.start);
                          setEnd(preset.end);
                          setError("");
                        }}
                        title={preset.hint}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-mono-meta transition-all cursor-pointer ${
                          isPicked
                            ? "bg-primary text-primary-foreground border-primary shadow-xs"
                            : "bg-muted/50 border-border text-foreground/80 hover:border-primary/40 hover:text-primary"
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {error && (
                <p role="alert" className="text-xs text-destructive font-medium">
                  {error}
                </p>
              )}

              {/* Actions */}
              <div className="pt-2 flex items-center justify-between gap-3 border-t border-border">
                {initialSlot && onDelete ? (
                  <button
                    type="button"
                    onClick={onDelete}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                  >
                    <Trash2 size={14} />
                    Delete Slot
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 rounded-xl border border-border bg-card hover:bg-muted text-xs font-medium text-foreground transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
                  >
                    <Check size={14} />
                    {initialSlot ? "Update Slot" : "Save Slot"}
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};