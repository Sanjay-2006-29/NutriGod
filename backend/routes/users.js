const express = require("express");
const User = require("../models/User");
const requireAuth = require("../middleware/auth");
const { deriveTargets } = require("../utils/calculations");

const router = express.Router();

function sanitizeUser(user) {
  const obj = user.toObject();
  delete obj.passwordHash;
  return obj;
}

// GET /api/users/me
router.get("/me", requireAuth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: "User not found." });
  res.json({ user: sanitizeUser(user) });
});

// PUT /api/users/profile  - set/update onboarding profile, recalculates targets
router.put("/profile", requireAuth, async (req, res) => {
  try {
    const { age, gender, heightCm, weightKg, activityLevel, goal } = req.body;

    if (!age || !gender || !heightCm || !weightKg) {
      return res.status(400).json({ message: "Age, gender, height and weight are required." });
    }

    const profile = {
      age: Number(age),
      gender,
      heightCm: Number(heightCm),
      weightKg: Number(weightKg),
      activityLevel: activityLevel || "sedentary",
      goal: goal || "maintain",
    };

    const targets = deriveTargets(profile);

    const user = await User.findByIdAndUpdate(
      req.userId,
      { profile, targets },
      { new: true }
    );

    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not update profile." });
  }
});

// PUT /api/users/reminders
router.put("/reminders", requireAuth, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.userId,
      { reminderSettings: req.body },
      { new: true }
    );
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not update reminder settings." });
  }
});

// PUT /api/users/premium - demo-only toggle (no payment gateway wired up)
router.put("/premium", requireAuth, async (req, res) => {
  try {
    const { isPremium } = req.body;
    const user = await User.findByIdAndUpdate(
      req.userId,
      { isPremium: !!isPremium },
      { new: true }
    );
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not update premium status." });
  }
});

module.exports = router;
