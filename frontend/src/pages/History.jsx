import React, { useEffect, useState } from "react";
import client from "../api/client";

function todayString() {
  return new Date().toISOString().slice(0, 10);
}

export default function History() {
  const [date, setDate] = useState(todayString());
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    client
      .get("/meals", { params: { date } })
      .then((res) => setLogs(res.data.logs))
      .finally(() => setLoading(false));
  }, [date]);

  async function handleDelete(id) {
    await client.delete(`/meals/${id}`);
    setLogs((prev) => prev.filter((l) => l._id !== id));
  }

  const totalCalories = logs.reduce((s, l) => s + l.calories, 0);
  const totalFat = logs.reduce((s, l) => s + l.fatGrams, 0);

  const grouped = logs.reduce((acc, log) => {
    acc[log.category] = acc[log.category] || [];
    acc[log.category].push(log);
    return acc;
  }, {});

  return (
    <div className="page" style={{ maxWidth: 640 }}>
      <h1 className="display" style={{ fontSize: "1.8rem", marginBottom: "1.5rem" }}>History</h1>

      <div className="card" style={{ marginBottom: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <input type="date" value={date} max={todayString()} onChange={(e) => setDate(e.target.value)} style={{ width: "auto" }} />
        <div className="mono muted">{totalCalories} kcal · {Math.round(totalFat * 10) / 10}g fat</div>
      </div>

      {loading && <div className="muted">Loading...</div>}

      {!loading && logs.length === 0 && (
        <div className="card muted">Nothing logged on this day yet.</div>
      )}

      {Object.entries(grouped).map(([cat, entries]) => (
        <div key={cat} className="card" style={{ marginBottom: "1rem" }}>
          <h3 style={{ fontSize: "0.95rem", textTransform: "capitalize", marginBottom: "0.8rem" }}>{cat}</h3>
          {entries.map((log) => (
            <div key={log._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.5rem 0", borderTop: "1px solid var(--hairline)" }}>
              <div>
                <div>{log.foodNameSnapshot}</div>
                <div className="muted" style={{ fontSize: "0.8rem" }}>{log.servingGrams}g</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <div className="mono" style={{ textAlign: "right", fontSize: "0.9rem" }}>
                  <div>{log.calories} kcal</div>
                  <div className="muted">{log.fatGrams}g fat</div>
                </div>
                <button className="btn btn-danger" style={{ padding: "0.3rem 0.6rem", fontSize: "0.8rem" }} onClick={() => handleDelete(log._id)}>
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
