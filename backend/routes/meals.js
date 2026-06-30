const express = require("express");
const MealLog = require("../models/MealLog");
const FoodItem = require("../models/FoodItem");
const requireAuth = require("../middleware/auth");

const router = express.Router();

function todayString() {
  return new Date().toISOString().slice(0, 10);
}

// POST /api/meals - log a meal
router.post("/", requireAuth, async (req, res) => {
  try {
    const { foodId, category, servingGrams, date } = req.body;

    if (!foodId || !category || !servingGrams) {
      return res.status(400).json({ message: "Food, category and serving size are required." });
    }

    const food = await FoodItem.findById(foodId);
    if (!food) return res.status(404).json({ message: "Food not found." });

    const ratio = servingGrams / 100;
    const calories = Math.round(food.caloriesPer100g * ratio);
    const fatGrams = Math.round(food.fatPer100g * ratio * 10) / 10;

    const log = await MealLog.create({
      user: req.userId,
      food: food._id,
      foodNameSnapshot: food.name,
      category,
      servingGrams,
      calories,
      fatGrams,
      date: date || todayString(),
    });

    res.status(201).json({ log });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not log meal." });
  }
});

// GET /api/meals?date=YYYY-MM-DD
router.get("/", requireAuth, async (req, res) => {
  const date = req.query.date || todayString();
  const logs = await MealLog.find({ user: req.userId, date }).sort({ loggedAt: 1 });
  res.json({ logs });
});

// GET /api/meals/range?start=YYYY-MM-DD&end=YYYY-MM-DD
router.get("/range", requireAuth, async (req, res) => {
  const { start, end } = req.query;
  if (!start || !end) {
    return res.status(400).json({ message: "start and end dates are required." });
  }
  const logs = await MealLog.find({
    user: req.userId,
    date: { $gte: start, $lte: end },
  }).sort({ date: 1 });
  res.json({ logs });
});

// DELETE /api/meals/:id
router.delete("/:id", requireAuth, async (req, res) => {
  const log = await MealLog.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!log) return res.status(404).json({ message: "Log entry not found." });
  res.json({ message: "Deleted.", id: req.params.id });
});

module.exports = router;
