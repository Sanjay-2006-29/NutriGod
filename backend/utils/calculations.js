/**
 * Health calculation helpers.
 * BMR: Mifflin-St Jeor equation (widely used, good general accuracy).
 * TDEE: BMR * activity multiplier.
 * Calorie goal: TDEE adjusted by weight goal (deficit/surplus).
 * Fat goal: 25% of calorie goal, converted to grams (9 kcal/g), with a sane floor.
 */

const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2, // little/no exercise
  light: 1.375, // light exercise 1-3 days/week
  moderate: 1.55, // moderate exercise 3-5 days/week
  active: 1.725, // hard exercise 6-7 days/week
  very_active: 1.9, // very hard exercise & physical job
};

function calculateBMR({ gender, weightKg, heightCm, age }) {
  // Mifflin-St Jeor
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  if (gender === "male") return Math.round(base + 5);
  if (gender === "female") return Math.round(base - 161);
  // "other": average of male/female offsets as a neutral estimate
  return Math.round(base - 78);
}

function calculateTDEE(bmr, activityLevel) {
  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel] || ACTIVITY_MULTIPLIERS.sedentary;
  return Math.round(bmr * multiplier);
}

function calculateCalorieGoal(tdee, goal) {
  if (goal === "lose") return Math.round(tdee - 500); // ~0.5kg/week deficit
  if (goal === "gain") return Math.round(tdee + 350); // moderate lean surplus
  return tdee; // maintain
}

function calculateFatGoalGrams(calorieGoal, fatPercentOfCalories = 0.27) {
  const fatCalories = calorieGoal * fatPercentOfCalories;
  return Math.max(40, Math.round(fatCalories / 9)); // 9 kcal per gram of fat, 40g floor
}

function calculateBMI(weightKg, heightCm) {
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
}

function bmiCategory(bmi) {
  if (bmi < 18.5) return "underweight";
  if (bmi < 25) return "healthy";
  if (bmi < 30) return "overweight";
  return "obese";
}

// Deurenberg formula estimate - a rough body fat % estimate, clearly labelled as an estimate in the UI
function estimateBodyFatPercent({ bmi, age, gender }) {
  const genderFactor = gender === "male" ? 1 : gender === "female" ? 0 : 0.5;
  const bf = 1.2 * bmi + 0.23 * age - 10.8 * genderFactor - 5.4;
  return Math.max(3, Math.round(bf * 10) / 10);
}

function deriveTargets(profile) {
  const { age, gender, heightCm, weightKg, activityLevel, goal } = profile;
  const bmr = calculateBMR({ gender, weightKg, heightCm, age });
  const tdee = calculateTDEE(bmr, activityLevel);
  const calorieGoal = calculateCalorieGoal(tdee, goal);
  const fatGoalGrams = calculateFatGoalGrams(calorieGoal);
  return { bmr, tdee, calorieGoal, fatGoalGrams };
}

module.exports = {
  ACTIVITY_MULTIPLIERS,
  calculateBMR,
  calculateTDEE,
  calculateCalorieGoal,
  calculateFatGoalGrams,
  calculateBMI,
  bmiCategory,
  estimateBodyFatPercent,
  deriveTargets,
};
