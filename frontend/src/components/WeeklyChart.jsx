import React from "react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, ReferenceLine, CartesianGrid } from "recharts";

export default function WeeklyChart({ days, calorieGoal }) {
  const data = days.map((d) => ({
    ...d,
    label: new Date(d.date).toLocaleDateString("en-IN", { weekday: "short" }),
  }));

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid stroke="var(--hairline)" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="label" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
        <Tooltip
          contentStyle={{ background: "var(--surface)", border: "1px solid var(--hairline)", borderRadius: 8 }}
          labelStyle={{ color: "var(--text)" }}
        />
        <ReferenceLine y={calorieGoal} stroke="var(--gold)" strokeDasharray="4 4" label={{ value: "goal", fill: "var(--gold)", fontSize: 11, position: "right" }} />
        <Line type="monotone" dataKey="calories" stroke="var(--leaf)" strokeWidth={2.5} dot={{ r: 3 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}
