const express = require("express");
const FoodItem = require("../models/FoodItem");
const requireAuth = require("../middleware/auth");

const router = express.Router();

// GET /api/foods/search?q=chicken
router.get("/search", requireAuth, async (req, res) => {
  try {
    const q = (req.query.q || "").trim();
    if (!q) return res.json({ foods: [] });

    const foods = await FoodItem.find({
      $or: [
        { name: { $regex: q, $options: "i" } },
        { brand: { $regex: q, $options: "i" } },
      ],
    })
      .limit(25)
      .lean();

    res.json({ foods });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Search failed. Please try again." });
  }
});

// POST /api/foods/custom - user-created food
router.post("/custom", requireAuth, async (req, res) => {
  try {
    const { name, brand, caloriesPer100g, fatPer100g, proteinPer100g, carbsPer100g, defaultServingGrams } = req.body;

    if (!name || caloriesPer100g == null || fatPer100g == null) {
      return res.status(400).json({ message: "Name, calories and fat (per 100g) are required." });
    }

    const food = await FoodItem.create({
      name,
      brand,
      caloriesPer100g,
      fatPer100g,
      proteinPer100g: proteinPer100g || 0,
      carbsPer100g: carbsPer100g || 0,
      defaultServingGrams: defaultServingGrams || 100,
      isCustom: true,
      createdBy: req.userId,
    });

    res.status(201).json({ food });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not save food." });
  }
});

// GET /api/foods/mine - custom foods created by this user
router.get("/mine", requireAuth, async (req, res) => {
  const foods = await FoodItem.find({ createdBy: req.userId, isCustom: true }).sort({ createdAt: -1 });
  res.json({ foods });
});

module.exports = router;
