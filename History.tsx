// BMR & Nutrition Calculator Utilities

export interface UserMetrics {
  age: number;
  weight_kg: number;
  height_cm: number;
  gender: "male" | "female";
  activity_level: "sedentary" | "light" | "moderate" | "active" | "very_active";
  goal: "lose" | "maintain" | "gain" | "bulk";
  experience_level: "beginner" | "intermediate" | "athlete";
}

// Mifflin-St Jeor equation
export function calculateBMR(metrics: UserMetrics): number {
  const { weight_kg, height_cm, age, gender } = metrics;
  if (gender === "male") {
    return Math.round(10 * weight_kg + 6.25 * height_cm - 5 * age + 5);
  }
  return Math.round(10 * weight_kg + 6.25 * height_cm - 5 * age - 161);
}

const ACTIVITY_MULTIPLIERS: Record<string, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export function calculateTDEE(bmr: number, activityLevel: string): number {
  return Math.round(bmr * (ACTIVITY_MULTIPLIERS[activityLevel] || 1.55));
}

export function calculateCalorieTarget(tdee: number, goal: string): number {
  switch (goal) {
    case "lose": return Math.round(tdee - 500);
    case "gain": return Math.round(tdee + 300);
    case "bulk": return Math.round(tdee + 500);
    default: return tdee;
  }
}

export function calculateMacros(calorieTarget: number, goal: string, experienceLevel: string) {
  // Protein: higher for athletes and those gaining/losing
  let proteinRatio = 0.3;
  let fatRatio = 0.25;

  if (experienceLevel === "athlete") {
    proteinRatio = 0.35;
    fatRatio = 0.2;
  } else if (goal === "lose") {
    proteinRatio = 0.35;
    fatRatio = 0.25;
  } else if (goal === "bulk" || goal === "gain") {
    proteinRatio = 0.3;
    fatRatio = 0.2;
  }

  const carbRatio = 1 - proteinRatio - fatRatio;

  return {
    protein_g: Math.round((calorieTarget * proteinRatio) / 4),
    carbs_g: Math.round((calorieTarget * carbRatio) / 4),
    fats_g: Math.round((calorieTarget * fatRatio) / 9),
  };
}

export function getAdaptiveCalories(
  calorieTarget: number,
  weeklyWeightChange: number,
  goal: string
): number {
  // Adjust based on actual progress
  if (goal === "lose" && weeklyWeightChange > 0) {
    return Math.round(calorieTarget - 100); // Not losing, reduce more
  }
  if (goal === "gain" && weeklyWeightChange < 0) {
    return Math.round(calorieTarget + 100); // Not gaining, increase
  }
  return calorieTarget;
}

export const ACTIVITY_LEVELS = [
  { value: "sedentary", label: "Sedentary", desc: "Little to no exercise" },
  { value: "light", label: "Light", desc: "Light exercise 1-3 days/week" },
  { value: "moderate", label: "Moderate", desc: "Moderate exercise 3-5 days/week" },
  { value: "active", label: "Active", desc: "Hard exercise 6-7 days/week" },
  { value: "very_active", label: "Very Active", desc: "Intense exercise + physical job" },
];

export const GOALS = [
  { value: "lose", label: "Lose Weight", desc: "Calorie deficit for fat loss" },
  { value: "maintain", label: "Maintain", desc: "Keep current weight" },
  { value: "gain", label: "Lean Gain", desc: "Moderate surplus for muscle" },
  { value: "bulk", label: "Bulk", desc: "Aggressive surplus for mass" },
];

export const EXPERIENCE_LEVELS = [
  { value: "beginner", label: "Beginner", desc: "New to fitness & nutrition" },
  { value: "intermediate", label: "Intermediate", desc: "Some tracking experience" },
  { value: "athlete", label: "Athlete", desc: "Advanced fitness enthusiast" },
];
