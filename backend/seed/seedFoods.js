// Seeds a small curated set of common foods so the app is usable without
// wiring up an external API key (e.g. USDA FoodData Central) for the demo.
// Values are approximate per 100g, sourced from common nutrition references.
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const FoodItem = require("../models/FoodItem");

const foods = [
  { name: "Boiled Egg", caloriesPer100g: 155, fatPer100g: 11, proteinPer100g: 13, carbsPer100g: 1.1, defaultServingGrams: 50 },
  { name: "Chicken Breast (grilled)", caloriesPer100g: 165, fatPer100g: 3.6, proteinPer100g: 31, carbsPer100g: 0, defaultServingGrams: 150 },
  { name: "Basmati Rice (cooked)", caloriesPer100g: 121, fatPer100g: 0.4, proteinPer100g: 2.7, carbsPer100g: 25, defaultServingGrams: 150 },
  { name: "Chapati (whole wheat)", caloriesPer100g: 297, fatPer100g: 7.4, proteinPer100g: 9, carbsPer100g: 50, defaultServingGrams: 40 },
  { name: "Dal (cooked, toor)", caloriesPer100g: 116, fatPer100g: 0.4, proteinPer100g: 7, carbsPer100g: 20, defaultServingGrams: 150 },
  { name: "Paneer", caloriesPer100g: 265, fatPer100g: 20.8, proteinPer100g: 18, carbsPer100g: 1.2, defaultServingGrams: 100 },
  { name: "Curd / Yogurt (plain)", caloriesPer100g: 60, fatPer100g: 3.3, proteinPer100g: 3.5, carbsPer100g: 4.7, defaultServingGrams: 150 },
  { name: "Banana", caloriesPer100g: 89, fatPer100g: 0.3, proteinPer100g: 1.1, carbsPer100g: 23, defaultServingGrams: 120 },
  { name: "Apple", caloriesPer100g: 52, fatPer100g: 0.2, proteinPer100g: 0.3, carbsPer100g: 14, defaultServingGrams: 180 },
  { name: "Almonds", caloriesPer100g: 579, fatPer100g: 49.9, proteinPer100g: 21, carbsPer100g: 22, defaultServingGrams: 20 },
  { name: "Oats (cooked, plain)", caloriesPer100g: 71, fatPer100g: 1.5, proteinPer100g: 2.5, carbsPer100g: 12, defaultServingGrams: 200 },
  { name: "Whole Milk", caloriesPer100g: 61, fatPer100g: 3.3, proteinPer100g: 3.2, carbsPer100g: 4.8, defaultServingGrams: 250 },
  { name: "Salmon (grilled)", caloriesPer100g: 206, fatPer100g: 12, proteinPer100g: 22, carbsPer100g: 0, defaultServingGrams: 150 },
  { name: "Idli", caloriesPer100g: 130, fatPer100g: 0.5, proteinPer100g: 3.5, carbsPer100g: 27, defaultServingGrams: 80 },
  { name: "Dosa (plain)", caloriesPer100g: 168, fatPer100g: 3.7, proteinPer100g: 3.9, carbsPer100g: 29, defaultServingGrams: 100 },
  { name: "Sambar", caloriesPer100g: 65, fatPer100g: 1.8, proteinPer100g: 3, carbsPer100g: 9, defaultServingGrams: 200 },
  { name: "Peanut Butter", caloriesPer100g: 588, fatPer100g: 50, proteinPer100g: 25, carbsPer100g: 20, defaultServingGrams: 20 },
  { name: "Brown Rice (cooked)", caloriesPer100g: 111, fatPer100g: 0.9, proteinPer100g: 2.6, carbsPer100g: 23, defaultServingGrams: 150 },
  { name: "French Fries", caloriesPer100g: 312, fatPer100g: 15, proteinPer100g: 3.4, carbsPer100g: 41, defaultServingGrams: 100 },
  { name: "Pizza (cheese, regular crust)", caloriesPer100g: 266, fatPer100g: 10, proteinPer100g: 11, carbsPer100g: 33, defaultServingGrams: 120 },
  { name: "Avocado", caloriesPer100g: 160, fatPer100g: 14.7, proteinPer100g: 2, carbsPer100g: 8.5, defaultServingGrams: 100 },
  { name: "Broccoli (steamed)", caloriesPer100g: 35, fatPer100g: 0.4, proteinPer100g: 2.4, carbsPer100g: 7, defaultServingGrams: 100 },
  { name: "Boiled Potato", caloriesPer100g: 87, fatPer100g: 0.1, proteinPer100g: 1.9, carbsPer100g: 20, defaultServingGrams: 150 },
  { name: "Mixed Nuts", caloriesPer100g: 607, fatPer100g: 54, proteinPer100g: 20, carbsPer100g: 19, defaultServingGrams: 25 },
  { name: "Black Coffee", caloriesPer100g: 1, fatPer100g: 0, proteinPer100g: 0.1, carbsPer100g: 0, defaultServingGrams: 150 },
];

async function run() {
  await connectDB();
  const existing = await FoodItem.countDocuments({ isCustom: false });
  if (existing > 0) {
    console.log(`Database already has ${existing} seeded foods. Skipping (delete them first to reseed).`);
    process.exit(0);
  }
  await FoodItem.insertMany(foods.map((f) => ({ ...f, isCustom: false })));
  console.log(`Seeded ${foods.length} foods.`);
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
