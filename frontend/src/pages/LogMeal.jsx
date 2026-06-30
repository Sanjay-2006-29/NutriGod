import React, { useEffect, useState } from "react";
import client from "../api/client";

const CATEGORIES = ["breakfast", "lunch", "dinner", "snack"];

export default function LogMeal() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [serving, setServing] = useState(100);
  const [category, setCategory] = useState("breakfast");
  const [message, setMessage] = useState("");
  const [searching, setSearching] = useState(false);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customFood, setCustomFood] = useState({ name: "", caloriesPer100g: "", fatPer100g: "" });

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    setSearching(true);
    const t = setTimeout(() => {
      client
        .get("/foods/search", { params: { q: query } })
        .then((res) => setResults(res.data.foods))
        .finally(() => setSearching(false));
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  function selectFood(food) {
    setSelected(food);
    setServing(food.defaultServingGrams || 100);
  }

  async function handleLog(e) {
    e.preventDefault();
    setMessage("");
    try {
      await client.post("/meals", { foodId: selected._id, category, servingGrams: Number(serving) });
      setMessage(`Logged ${selected.name} (${category}).`);
      setSelected(null);
      setQuery("");
      setResults([]);
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not log this meal.");
    }
  }

  async function handleCreateCustom(e) {
    e.preventDefault();
    try {
      const res = await client.post("/foods/custom", customFood);
      selectFood(res.data.food);
      setShowCustomForm(false);
      setCustomFood({ name: "", caloriesPer100g: "", fatPer100g: "" });
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not save this food.");
    }
  }

  const previewCalories = selected ? Math.round((selected.caloriesPer100g * serving) / 100) : 0;
  const previewFat = selected ? Math.round(((selected.fatPer100g * serving) / 100) * 10) / 10 : 0;

  return (
    <div className="page" style={{ maxWidth: 640 }}>
      <h1 className="display" style={{ fontSize: "1.8rem", marginBottom: "1.5rem" }}>Log a meal</h1>

      {!selected ? (
        <div className="card">
          <label className="muted" style={{ fontSize: "0.85rem" }}>Search food</label>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. chicken, rice, banana..."
            autoFocus
          />
          <div style={{ marginTop: "1rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {searching && <div className="muted">Searching...</div>}
            {!searching && query && results.length === 0 && (
              <div className="muted" style={{ fontSize: "0.9rem" }}>
                No matches. <button className="btn btn-ghost" style={{ padding: "0.2rem 0.6rem" }} onClick={() => setShowCustomForm(true)}>Add a custom food</button>
              </div>
            )}
            {results.map((food) => (
              <button
                key={food._id}
                onClick={() => selectFood(food)}
                className="btn btn-ghost"
                style={{ justifyContent: "space-between", textAlign: "left" }}
              >
                <span>{food.name}</span>
                <span className="mono muted">{food.caloriesPer100g} kcal/100g</span>
              </button>
            ))}
          </div>

          {showCustomForm && (
            <form onSubmit={handleCreateCustom} className="card" style={{ marginTop: "1rem", display: "flex", flexDirection: "column", gap: "0.7rem" }}>
              <input placeholder="Food name" required value={customFood.name} onChange={(e) => setCustomFood({ ...customFood, name: e.target.value })} />
              <input type="number" placeholder="Calories per 100g" required value={customFood.caloriesPer100g} onChange={(e) => setCustomFood({ ...customFood, caloriesPer100g: e.target.value })} />
              <input type="number" placeholder="Fat (g) per 100g" required value={customFood.fatPer100g} onChange={(e) => setCustomFood({ ...customFood, fatPer100g: e.target.value })} />
              <button className="btn btn-primary" type="submit">Save food</button>
            </form>
          )}
        </div>
      ) : (
        <form onSubmit={handleLog} className="card" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ fontSize: "1.1rem" }}>{selected.name}</h3>
            <button type="button" className="btn btn-ghost" onClick={() => setSelected(null)} style={{ padding: "0.3rem 0.7rem" }}>Change</button>
          </div>

          <div>
            <label className="muted" style={{ fontSize: "0.85rem" }}>Serving size (grams)</label>
            <input type="number" min="1" value={serving} onChange={(e) => setServing(e.target.value)} />
          </div>

          <div>
            <label className="muted" style={{ fontSize: "0.85rem" }}>Meal</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
              ))}
            </select>
          </div>

          <div className="mono muted" style={{ fontSize: "0.9rem" }}>
            ≈ {previewCalories} kcal · {previewFat}g fat
          </div>

          <button className="btn btn-primary" type="submit">Add to log</button>
        </form>
      )}

      {message && <p style={{ marginTop: "1rem", color: "var(--leaf)" }}>{message}</p>}
    </div>
  );
}
