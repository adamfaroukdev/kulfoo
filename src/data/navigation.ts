import {
  BarChart3,
  CalendarDays,
  LayoutDashboard,
  ListChecks,
  Refrigerator,
  Salad,
  Settings,
  ShoppingCart,
  type LucideIcon,
} from 'lucide-react';

export type NavigationItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  description: string;
};

export const navigationItems: NavigationItem[] = [
  { label: 'Dashboard', href: '/', icon: LayoutDashboard, description: 'Your daily overview' },
  { label: 'Meal Planner', href: '/meal-planner', icon: CalendarDays, description: 'Plan your week' },
  { label: 'Nutrition', href: '/nutrition', icon: Salad, description: 'Track your nutrition' },
  { label: 'Groceries & Budget', href: '/groceries', icon: ShoppingCart, description: 'Shop with intention' },
  { label: 'My Kitchen', href: '/kitchen', icon: Refrigerator, description: 'Keep your kitchen ready' },
  { label: 'Recipes', href: '/recipes', icon: ListChecks, description: 'Save your favourites' },
  { label: 'Insights', href: '/insights', icon: BarChart3, description: 'Learn from your habits' },
  { label: 'Settings', href: '/settings', icon: Settings, description: 'Make KULFOO yours' },
];
