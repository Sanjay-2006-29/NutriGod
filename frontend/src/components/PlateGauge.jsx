import React from "react";

/**
 * Signature visual: today's intake rendered as a plate seen from above, filling
 * clockwise like food being served — rather than a generic circular progress ring.
 * percent: 0-100+ (can exceed 100 to show over-budget in persimmon)
 */
export default function PlateGauge({ percent, label, sublabel, size = 200 }) {
  const clamped = Math.min(percent, 100);
  const isOver = percent > 100;
  const radius = size / 2 - 14;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;
  const dash = (clamped / 100) * circumference;
  const color = isOver ? "var(--persimmon)" : percent > 90 ? "var(--gold)" : "var(--leaf)";

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem" }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* plate rim */}
        <circle cx={center} cy={center} r={radius + 9} fill="none" stroke="var(--hairline)" strokeWidth="2" />
        {/* empty plate */}
        <circle cx={center} cy={center} r={radius} fill="var(--surface-raised)" stroke="var(--hairline)" strokeWidth="1" />
        {/* fill arc, like food being plated clockwise from 12 o'clock */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeDasharray={`${dash} ${circumference - dash}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${center} ${center})`}
          style={{ transition: "stroke-dasharray 0.5s ease" }}
        />
        <text
          x={center}
          y={center - 4}
          textAnchor="middle"
          className="mono"
          fontSize={size * 0.16}
          fill="var(--text)"
          fontWeight="600"
        >
          {Math.round(percent)}%
        </text>
        <text x={center} y={center + 18} textAnchor="middle" fontSize="11" fill="var(--text-muted)">
          {isOver ? "over today's plate" : "of today's plate"}
        </text>
      </svg>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontWeight: 600 }}>{label}</div>
        {sublabel && <div className="muted" style={{ fontSize: "0.85rem" }}>{sublabel}</div>}
      </div>
    </div>
  );
}
