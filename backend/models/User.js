const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },

    // Profile used for BMR/TDEE calculation
    profile: {
      age: { type: Number },
      gender: { type: String, enum: ["male", "female", "other"] },
      heightCm: { type: Number },
      weightKg: { type: Number },
      activityLevel: {
        type: String,
        enum: ["sedentary", "light", "moderate", "active", "very_active"],
        default: "sedentary",
      },
      goal: {
        type: String,
        enum: ["lose", "maintain", "gain"],
        default: "maintain",
      },
    },

    // Computed & cached daily targets (recalculated whenever profile changes)
    targets: {
      bmr: { type: Number, default: 0 },
      tdee: { type: Number, default: 0 },
      calorieGoal: { type: Number, default: 2000 },
      fatGoalGrams: { type: Number, default: 65 },
    },

    isPremium: { type: Boolean, default: false },

    streak: {
      current: { type: Number, default: 0 },
      longest: { type: Number, default: 0 },
      lastGoalMetDate: { type: String, default: null }, // YYYY-MM-DD
    },

    reminderSettings: {
      waterEnabled: { type: Boolean, default: true },
      movementEnabled: { type: Boolean, default: true },
      mealEnabled: { type: Boolean, default: true },
      waterIntervalMinutes: { type: Number, default: 90 },
      movementIntervalMinutes: { type: Number, default: 60 },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);
