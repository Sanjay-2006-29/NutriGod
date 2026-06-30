const mongoose = require("mongoose");

// Foods can be global (seeded/shared) or owned by a single user (custom foods)
const FoodItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    brand: { type: String, trim: true, default: "" },
    caloriesPer100g: { type: Number, required: true },
    fatPer100g: { type: Number, required: true },
    proteinPer100g: { type: Number, default: 0 },
    carbsPer100g: { type: Number, default: 0 },
    defaultServingGrams: { type: Number, default: 100 },
    isCustom: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

FoodItemSchema.index({ name: "text", brand: "text" });

module.exports = mongoose.model("FoodItem", FoodItemSchema);
