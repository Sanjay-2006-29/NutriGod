import React, { useEffect, useState } from "react";
import client from "../api/client";
import { useAuth } from "../context/AuthContext.jsx";
import PlateGauge from "../components/PlateGauge.jsx";
import BMIGauge from "../components/BMIGauge.jsx";
import WeeklyChart from "../components/WeeklyChart.jsx";
import ReminderToast from "../components/ReminderToast.jsx";

export default function Dashboard() {
  const { user, refreshUser } = useAuth();
  const [today, setToday] = useState(null);
  const [health, setHealth] = useState(null);
  const [weekly, setWeekly] = useState(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(false);

  useEffect(() => {
    Promise.all([
      client.get("/dashboard/today"),
      client.get("/dashboard/health"),
      client.get("/dashboard/weekly"),
      client.post("/dashboard/streak/check"),
    ])
      .then(([t, h, w]) => {
        setToday(t.data);
        setHealth(h.data);
        setWeekly(w.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  async function togglePremium() {
    setUpgrading(true);
    try {
      const res = await client.put("/users/premium", { isPremium: !user.isPremium });
      refreshUser(res.data.user);
    } finally {
      setUpgrading(false);
    }
  }

  if (loading) return <div className="page muted">Loading your dashboard...</div>;

  return (
    <div className="page">
      <ReminderToast settings={user.reminderSettings} />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "2rem" }}>
        <div>
          <h1 className="display" style={{ fontSize: "1.8rem" }}>Hi {user.name.split(" ")[0]}, here's today</h1>
          <p className="muted">{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</p>
        </div>
        <div style={{ textAlign: "right" }}>
          <div className="mono" style={{ fontSize: "1.4rem", color: "var(--gold)" }}>🔥 {user.streak?.current || 0}</div>
          <div className="muted" style={{ fontSize: "0.8rem" }}>day streak</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1.5rem", marginBottom: "1.5rem" }}>
        <div className="card" style={{ display: "flex", justifyContent: "center" }}>
          <PlateGauge
            percent={today.percentUsed.calories}
            label={`${today.totals.calories} / ${today.goals.calorieGoal} kcal`}
            sublabel={`${today.remaining.calories} kcal remaining today`}
          />
        </div>
        <div className="card" style={{ display: "flex", justifyContent: "center" }}>
          <PlateGauge
            percent={today.percentUsed.fat}
            label={`${today.totals.fatGrams}g / ${today.goals.fatGoalGrams}g fat`}
            sublabel={`${today.remaining.fatGrams}g remaining today`}
          />
        </div>
        <div className="card">
          <h3 style={{ marginBottom: "1rem", fontSize: "1rem" }}>BMI &amp; health zone</h3>
          {health && <BMIGauge bmi={health.bmi} category={health.category} />}
          {health && (
            <div className="muted" style={{ fontSize: "0.8rem", marginTop: "0.8rem" }}>
              Est. body fat: <span className="mono">{health.bodyFatPercent}%</span> · TDEE: <span className="mono">{health.tdee} kcal</span>
            </div>
          )}
        </div>
      </div>

      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <h3 style={{ marginBottom: "1rem", fontSize: "1rem" }}>Last 7 days</h3>
        {weekly && <WeeklyChart days={weekly.days} calorieGoal={today.goals.calorieGoal} />}
      </div>

      {!user.isPremium ? (
        <div className="card" style={{ borderColor: "var(--gold)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h3 style={{ fontSize: "1rem", marginBottom: "0.3rem" }}>NutriGuard Pro</h3>
            <p className="muted" style={{ fontSize: "0.9rem", margin: 0 }}>
              AI meal recommendations, weekly export, and custom food sets.
            </p>
          </div>
          <button className="btn btn-primary" onClick={togglePremium} disabled={upgrading}>
            {upgrading ? "Upgrading..." : "Try Pro (demo)"}
          </button>
        </div>
      ) : (
        <div className="card" style={{ borderColor: "var(--gold)" }}>
          <h3 style={{ fontSize: "1rem", marginBottom: "0.3rem" }}>You're on NutriGuard Pro 🎉</h3>
          <p className="muted" style={{ fontSize: "0.9rem", margin: 0 }}>
            This demo toggle stands in for a real payment flow — pair it with a gateway like Razorpay/Stripe for production.
          </p>
        </div>
      )}
    </div>
  );
}
