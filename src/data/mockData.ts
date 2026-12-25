import type { InventoryItem, MealDay, NotificationItem } from '@/types';

export const nutritionSummary = {
  calories: { value: '1,248', target: '2,100 kcal', progress: 59 },
  protein: { value: '64 g', target: '120 g', progress: 53 },
  carbs: { value: '142 g', target: '260 g', progress: 55 },
  fat: { value: '38 g', target: '70 g', progress: 54 },
};

export const budgetSummary = {
  budget: 850,
  spent: 486,
  remaining: 364,
  progress: 57,
};

export const hydrationSummary = {
  consumed: '1.4 L',
  target: '2.0 L',
  progress: 70,
};

export const weeklyMeals: MealDay[] = [
  { day: 'Mon', date: '12', breakfast: 'Eggs & khobz', lunch: 'Chicken tagine', dinner: 'Zaalouk & rice', snack: 'Orange' },
  { day: 'Tue', date: '13', breakfast: 'Yoghurt & fruit', lunch: 'Lentil soup', dinner: 'Grilled chicken bowl', snack: 'Almonds' },
  { day: 'Wed', date: '14', breakfast: 'Msemen & eggs', lunch: 'Veggie couscous', dinner: 'Tomato pasta', snack: 'Dates' },
  { day: 'Thu', date: '15', breakfast: 'Oats & banana', lunch: 'Moroccan salad', dinner: 'Herb rice bowl', snack: 'Apple' },
  { day: 'Fri', date: '16', breakfast: 'Avocado toast', lunch: 'Harira', dinner: 'Roast vegetables', snack: 'Yoghurt' },
  { day: 'Sat', date: '17', breakfast: 'Harcha & honey', lunch: 'Fish & chermoula', dinner: 'Chicken sandwich', snack: 'Fruit' },
  { day: 'Sun', date: '18', breakfast: 'Shakshuka', lunch: 'Couscous vegetables', dinner: 'Green salad', snack: 'Nuts' },
];

export const initialInventory: InventoryItem[] = [
  { id: 1, name: 'Eggs', quantity: '6 pieces', location: 'Fridge', expiry: 'In 5 days', status: 'fresh' },
  { id: 2, name: 'Tomatoes', quantity: '4 pieces', location: 'Fridge', expiry: 'In 2 days', status: 'soon' },
  { id: 3, name: 'Potatoes', quantity: '1 kg', location: 'Pantry', status: 'fresh' },
  { id: 4, name: 'Rice', quantity: '750 g', location: 'Pantry', status: 'low' },
  { id: 5, name: 'Chicken', quantity: '500 g', location: 'Freezer', expiry: 'In 12 days', status: 'fresh' },
  { id: 6, name: 'Onions', quantity: '3 pieces', location: 'Pantry', status: 'fresh' },
];

export const notifications: NotificationItem[] = [
  { id: 1, title: 'Tomatoes need attention', detail: 'Use them in the next 2 days', time: '10 min ago', tone: 'amber' },
  { id: 2, title: 'Your week is taking shape', detail: '3 meals are ready to plan', time: 'Yesterday', tone: 'sage' },
  { id: 3, title: 'Weekly overview is ready', detail: 'See where your food routine stands', time: 'Monday', tone: 'charcoal' },
];
