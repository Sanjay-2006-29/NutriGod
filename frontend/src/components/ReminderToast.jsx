import React, { useEffect, useState } from "react";

/**
 * Lightweight client-side reminder engine. Runs entirely in the browser tab
 * (no backend scheduling needed for the demo) using the user's saved intervals.
 */
export default function ReminderToast({ settings }) {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!settings) return;
    const timers = [];

    if (settings.waterEnabled) {
      timers.push(
        setInterval(() => {
          setToast({ icon: "💧", text: "Time for a glass of water." });
        }, (settings.waterIntervalMinutes || 90) * 60 * 1000)
      );
    }
    if (settings.movementEnabled) {
      timers.push(
        setInterval(() => {
          setToast({ icon: "🏃", text: "Take a 5 minute movement break." });
        }, (settings.movementIntervalMinutes || 60) * 60 * 1000)
      );
    }

    return () => timers.forEach(clearInterval);
  }, [settings]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 8000);
    return () => clearTimeout(t);
  }, [toast]);

  if (!toast) return null;

  return (
    <div
      role="status"
      style={{
        position: "fixed",
        bottom: "1.5rem",
        right: "1.5rem",
        background: "var(--surface-raised)",
        border: "1px solid var(--hairline)",
        borderRadius: "var(--radius-md)",
        padding: "0.9rem 1.2rem",
        display: "flex",
        alignItems: "center",
        gap: "0.7rem",
        boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
        zIndex: 50,
      }}
    >
      <span style={{ fontSize: "1.4rem" }}>{toast.icon}</span>
      <span style={{ fontSize: "0.9rem" }}>{toast.text}</span>
      <button className="btn btn-ghost" style={{ padding: "0.2rem 0.6rem", fontSize: "0.8rem" }} onClick={() => setToast(null)}>
        Dismiss
      </button>
    </div>
  );
}
