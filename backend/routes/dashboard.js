const express = require("express");
const MealLog = require("../models/MealLog");
const User = require("../models/User");
const requireAuth = require("../middleware/auth");
const { calculateBMI, bmiCategory, estimateBodyFatPercent } = require("../utils/calculations");

const router = express.Router();

function todayString() {
  return new Date().toISOString().slice(0, 10);
}

function dateStringDaysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

// GET /api/dashboard/today - today's totals vs goals, by category
router.get("/today", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "User not found." });

    const date = todayString();
    const logs = await MealLog.find({ user: req.userId, date });

    const totals = logs.reduce(
      (acc, log) => {
        acc.calories += log.calories;
        acc.fatGrams += log.fatGrams;
        acc.byCategory[log.category] = (acc.byCategory[log.category] || 0) + log.calories;
        return acc;
      },
      { calories: 0, fatGrams: 0, byCategory: {} }
    );

    res.json({
      date,
      totals,
      goals: user.targets,
      remaining: {
        calories: Math.max(0, user.targets.calorieGoal - totals.calories),
        fatGrams: Math.max(0, user.targets.fatGoalGrams - totals.fatGrams),
      },
      percentUsed: {
        calories: user.targets.calorieGoal
          ? Math.round((totals.calories / user.targets.calorieGoal) * 100)
          : 0,
        fat: user.targets.fatGoalGrams
          ? Math.round((totals.fatGrams / user.targets.fatGoalGrams) * 100)
          : 0,
      },
      logCount: logs.length,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not load today's dashboard." });
  }
});

// GET /api/dashboard/weekly - last 7 days totals, for trend chart
router.get("/weekly", requireAuth, async (req, res) => {
  try {
    const start = dateStringDaysAgo(6);
    const end = todayString();

    const logs = await MealLog.find({
      user: req.userId,
      date: { $gte: start, $lte: end },
    });

    const byDate = {};
    for (let i = 6; i >= 0; i--) {
      const d = dateStringDaysAgo(i);
      byDate[d] = { date: d, calories: 0, fatGrams: 0 };
    }
    logs.forEach((log) => {
      if (byDate[log.date]) {
        byDate[log.date].calories += log.calories;
        byDate[log.date].fatGrams += log.fatGrams;
      }
    });

    res.json({ days: Object.values(byDate) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not load weekly trend." });
  }
});

// GET /api/dashboard/health - BMI, TDEE, estimated body fat
router.get("/health", requireAuth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: "User not found." });
  const { age, gender, heightCm, weightKg } = user.profile || {};

  if (!heightCm || !weightKg) {
    return res.status(400).json({ message: "Complete your profile to see health stats." });
  }

  const bmi = calculateBMI(weightKg, heightCm);
  const category = bmiCategory(bmi);
  const bodyFatPercent = estimateBodyFatPercent({ bmi, age: age || 25, gender: gender || "other" });

  res.json({
    bmi,
    category,
    bodyFatPercent,
    bmr: user.targets.bmr,
    tdee: user.targets.tdee,
    note: "Body fat % is an estimate (Deurenberg formula) based on BMI, age and gender — not a substitute for clinical measurement.",
  });
});

// POST /api/dashboard/streak/check - call once per session; updates streak if yesterday's goal was met
router.post("/streak/check", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const yesterday = dateStringDaysAgo(1);

    if (user.streak.lastGoalMetDate === yesterday || user.streak.lastGoalMetDate === todayString()) {
      return res.json({ streak: user.streak }); // already evaluated
    }

    const logs = await MealLog.find({ user: req.userId, date: yesterday });
    const totalCalories = logs.reduce((sum, l) => sum + l.calories, 0);
    const goal = user.targets.calorieGoal;
    const metGoal = logs.length > 0 && totalCalories <= goal * 1.1 && totalCalories >= goal * 0.7;

    if (metGoal) {
      const continuesStreak = user.streak.lastGoalMetDate === dateStringDaysAgo(2);
      user.streak.current = continuesStreak ? user.streak.current + 1 : 1;
      user.streak.longest = Math.max(user.streak.longest, user.streak.current);
      user.streak.lastGoalMetDate = yesterday;
    } else if (logs.length > 0) {
      user.streak.current = 0;
    }

    await user.save();
    res.json({ streak: user.streak });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not update streak." });
  }
});

module.exports = router;
