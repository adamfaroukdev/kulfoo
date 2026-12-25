import type { ActivityLevel, NutritionGoal } from '@/types/onboarding';
import type { ChoiceOption } from '@/onboarding/ChoiceCheckboxes';

export const cuisineOptions: ChoiceOption[] = [
  { id: 'moroccan', label: 'Moroccan' },
  { id: 'mediterranean', label: 'Mediterranean' },
  { id: 'middle_eastern', label: 'Middle Eastern' },
  { id: 'north_african', label: 'North African' },
  { id: 'asian', label: 'Asian' },
  { id: 'italian', label: 'Italian' },
  { id: 'mexican', label: 'Mexican' },
  { id: 'other', label: 'Other cuisines' },
];

export const dietaryOptions: ChoiceOption[] = [
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'vegan', label: 'Vegan' },
  { id: 'halal', label: 'Halal' },
  { id: 'pescatarian', label: 'Pescatarian' },
  { id: 'gluten_free', label: 'Gluten-free' },
  { id: 'dairy_free', label: 'Dairy-free' },
];

export const nutritionGoalOptions: readonly ChoiceOption<NutritionGoal>[] = [
  { id: 'balanced_eating', label: 'Eat a balanced diet' },
  { id: 'weight_management', label: 'Manage my weight' },
  { id: 'sports_performance', label: 'Support sports and activity' },
  { id: 'understand_nutrition', label: 'Understand my nutrition' },
];

export const activityLevelOptions: readonly ChoiceOption<ActivityLevel>[] = [
  { id: 'low', label: 'Mostly sitting' },
  { id: 'light', label: 'Light activity' },
  { id: 'moderate', label: 'Moderate activity' },
  { id: 'high', label: 'High activity' },
  { id: 'very_high', label: 'Very high activity' },
];
