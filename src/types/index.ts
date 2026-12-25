export type QuickActionKind = 'plan' | 'groceries' | 'ingredient';

export type MealDay = {
  day: string;
  date: string;
  breakfast: string;
  lunch: string;
  dinner: string;
  snack: string;
};

export type InventoryItem = {
  id: number;
  name: string;
  quantity: string;
  location: string;
  expiry?: string;
  status?: 'fresh' | 'soon' | 'low';
};

export type NotificationItem = {
  id: number;
  title: string;
  detail: string;
  time: string;
  tone: 'sage' | 'amber' | 'charcoal';
};
