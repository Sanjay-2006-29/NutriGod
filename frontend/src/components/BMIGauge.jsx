import React from "react";

const ZONES = [
  { max: 18.5, color: "var(--gold)", label: "Underweight" },
  { max: 25, color: "var(--leaf)", label: "Healthy" },
  { max: 30, color: "var(--gold)", label: "Overweight" },
  { max: 99, color: "var(--persimmon)", label: "Obese" },
];

// BMI scale rendered as a horizontal banded gauge with a needle — a clinical chart
// reference rather than a generic donut, fitting the "health record" feel.
export default function BMIGauge({ bmi, category }) {
  const min = 14;
  const max = 40;
  const pct = Math.min(100, Math.max(0, ((bmi - min) / (max - min)) * 100));

  return (
    <div>
      <div style={{ display: "flex", height: "14px", borderRadius: "999px", overflow: "hidden" }}>
        <div style={{ flex: 4.5, background: "var(--gold)" }} />
        <div style={{ flex: 6.5, background: "var(--leaf)" }} />
        <div style={{ flex: 5, background: "var(--gold)" }} />
        <div style={{ flex: 9, background: "var(--persimmon)" }} />
      </div>
      <div style={{ position: "relative", height: "20px" }}>
        <div
          className="mono"
          style={{
            position: "absolute",
            left: `${pct}%`,
            transform: "translateX(-50%)",
            top: 0,
            fontSize: "0.8rem",
            fontWeight: 700,
          }}
        >
          ▲
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "0.25rem" }}>
        <span className="muted" style={{ fontSize: "0.75rem" }}>14</span>
        <span className="muted" style={{ fontSize: "0.75rem" }}>40</span>
      </div>
      <div style={{ marginTop: "0.75rem", display: "flex", alignItems: "baseline", gap: "0.6rem" }}>
        <span className="mono display" style={{ fontSize: "1.8rem" }}>{bmi}</span>
        <span style={{ color: "var(--text-muted)", textTransform: "capitalize" }}>{category}</span>
      </div>
    </div>
  );
}
