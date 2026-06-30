import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import client from "../api/client";
import { useAuth } from "../context/AuthContext.jsx";

export default function Onboarding() {
  const { refreshUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    age: "",
    gender: "female",
    heightCm: "",
    weightKg: "",
    activityLevel: "sedentary",
    goal: "maintain",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await client.put("/users/profile", form);
      refreshUser(res.data.user);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Could not save profile.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page" style={{ maxWidth: 520, paddingTop: "3.5rem" }}>
      <h1 className="display" style={{ fontSize: "1.9rem", marginBottom: "0.3rem" }}>Set up your plate</h1>
      <p className="muted" style={{ marginBottom: "2rem" }}>
        We use this to work out your daily calorie and fat targets (Mifflin-St Jeor formula).
      </p>

      <form onSubmit={handleSubmit} className="card" style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          <div>
            <label className="muted" style={{ fontSize: "0.85rem" }}>Age</label>
            <input type="number" required min="10" max="100" value={form.age} onChange={(e) => update("age", e.target.value)} />
          </div>
          <div>
            <label className="muted" style={{ fontSize: "0.85rem" }}>Gender</label>
            <select value={form.gender} onChange={(e) => update("gender", e.target.value)}>
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="muted" style={{ fontSize: "0.85rem" }}>Height (cm)</label>
            <input type="number" required min="100" max="250" value={form.heightCm} onChange={(e) => update("heightCm", e.target.value)} />
          </div>
          <div>
            <label className="muted" style={{ fontSize: "0.85rem" }}>Weight (kg)</label>
            <input type="number" required min="30" max="250" value={form.weightKg} onChange={(e) => update("weightKg", e.target.value)} />
          </div>
        </div>

        <div>
          <label className="muted" style={{ fontSize: "0.85rem" }}>Activity level</label>
          <select value={form.activityLevel} onChange={(e) => update("activityLevel", e.target.value)}>
            <option value="sedentary">Sedentary (little/no exercise)</option>
            <option value="light">Light (1-3 days/week)</option>
            <option value="moderate">Moderate (3-5 days/week)</option>
            <option value="active">Active (6-7 days/week)</option>
            <option value="very_active">Very active (hard daily training)</option>
          </select>
        </div>

        <div>
          <label className="muted" style={{ fontSize: "0.85rem" }}>Goal</label>
          <select value={form.goal} onChange={(e) => update("goal", e.target.value)}>
            <option value="lose">Lose weight</option>
            <option value="maintain">Maintain weight</option>
            <option value="gain">Gain weight</option>
          </select>
        </div>

        {error && <div style={{ color: "var(--persimmon)", fontSize: "0.85rem" }}>{error}</div>}

        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? "Calculating..." : "Calculate my targets"}
        </button>
      </form>
    </div>
  );
}
