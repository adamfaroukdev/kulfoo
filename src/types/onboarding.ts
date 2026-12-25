export const onboardingGoals = [
  { id: 'recipes', label: 'Discover recipes and make better dishes' },
  { id: 'nutrition', label: 'Track my nutrition and calories' },
  { id: 'meal_planning', label: 'Plan meals' },
  { id: 'groceries_budget', label: 'Manage groceries and budget' },
  { id: 'kitchen_inventory', label: 'Organize kitchen inventory' },
  { id: 'healthy_habits', label: 'Build healthier eating habits' },
] as const;

export type OnboardingGoal = (typeof onboardingGoals)[number]['id'];
export type OnboardingStep = 'purpose' | 'food_preferences' | 'cooking_habits' | 'nutrition' | 'completion' | 'complete';
export type OnboardingStatus = 'in_progress' | 'completed';
export type NutritionGoal = 'balanced_eating' | 'weight_management' | 'sports_performance' | 'understand_nutrition';
export type ActivityLevel = 'low' | 'light' | 'moderate' | 'high' | 'very_high';

export type NutritionProfile = {
  nutrition_goal: NutritionGoal | null;
  age: number | null;
  height_cm: number | null;
  current_weight_kg: number | null;
  activity_level: ActivityLevel | null;
};

export const isNutritionGoalRelevant = (goals: OnboardingGoal[]) =>
  goals.includes('nutrition') || goals.includes('healthy_habits');
