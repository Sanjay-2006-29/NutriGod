const mongoose = require("mongoose");

const MealLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    food: { type: mongoose.Schema.Types.ObjectId, ref: "FoodItem", required: true },
    foodNameSnapshot: { type: String, required: true }, // preserved even if food edited later
    category: {
      type: String,
      enum: ["breakfast", "lunch", "dinner", "snack"],
      required: true,
    },
    servingGrams: { type: Number, required: true },
    calories: { type: Number, required: true }, // computed at log time
    fatGrams: { type: Number, required: true }, // computed at log time
    date: { type: String, required: true }, // YYYY-MM-DD, local-day bucket for fast queries
    loggedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

MealLogSchema.index({ user: 1, date: 1 });

module.exports = mongoose.model("MealLog", MealLogSchema);
