import { ArrowUpRight, Coffee, Cookie, Moon } from 'lucide-react';
import type { ReactNode } from 'react';
import { weeklyMeals } from '@/data/mockData';
import { Badge } from '@/components/ui/Badge';

type WeeklyMealPreviewProps = {
  onOpenPlanner: () => void;
};

export function WeeklyMealPreview({ onOpenPlanner }: WeeklyMealPreviewProps) {
  return (
    <section className="rounded-[26px] border border-neutral-200/80 bg-white p-5 shadow-[0_8px_30px_rgba(23,26,24,0.03)] sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-charcoal-400">This week</p>
            <Badge tone="sage">Sample plan</Badge>
          </div>
          <h2 className="mt-1 font-display text-xl font-semibold tracking-tight text-charcoal-900">Your meals at a glance</h2>
          <p className="mt-1 text-sm text-charcoal-500">A flexible starting point for the week ahead.</p>
        </div>
        <button onClick={onOpenPlanner} className="flex items-center gap-1 self-start text-sm font-semibold text-charcoal-700 transition hover:text-sage-800">Open meal planner <ArrowUpRight size={16} /></button>
      </div>

      <div className="mt-6 overflow-x-auto pb-1">
        <div className="min-w-[780px]">
          <div className="grid grid-cols-[112px_repeat(7,minmax(92px,1fr))] gap-2 border-b border-neutral-100 pb-3">
            <div />
            {weeklyMeals.map((meal, index) => <div key={meal.day} className="px-2 text-center"><p className="text-xs font-semibold text-charcoal-500">{meal.day}</p><p className={index === 1 ? 'mx-auto mt-1 flex h-7 w-7 items-center justify-center rounded-full bg-charcoal-900 text-xs font-bold text-white' : 'mt-1 text-xs text-charcoal-400'}>{meal.date}</p></div>)}
          </div>
          <MealRow label="Breakfast" icon={<Coffee size={14} />} meals={weeklyMeals.map((meal) => meal.breakfast)} />
          <MealRow label="Lunch" icon={<span className="text-sm">☼</span>} meals={weeklyMeals.map((meal) => meal.lunch)} />
          <MealRow label="Dinner" icon={<Moon size={14} />} meals={weeklyMeals.map((meal) => meal.dinner)} />
          <MealRow label="Snack" icon={<Cookie size={14} />} meals={weeklyMeals.map((meal) => meal.snack)} muted />
        </div>
      </div>
    </section>
  );
}

type MealRowProps = {
  label: string;
  icon: ReactNode;
  meals: string[];
  muted?: boolean;
};

function MealRow({ label, icon, meals, muted = false }: MealRowProps) {
  return (
    <div className="grid grid-cols-[112px_repeat(7,minmax(92px,1fr))] gap-2 border-b border-neutral-100 py-3 last:border-b-0">
      <div className="flex items-center gap-2 px-2 text-xs font-semibold text-charcoal-500"><span className="text-sage-700">{icon}</span>{label}</div>
      {meals.map((meal, index) => <div key={`${meal}-${index}`} className={`rounded-xl px-2 py-2 text-center text-[11px] font-medium leading-4 ${muted ? 'text-charcoal-400' : 'bg-[#f5f7f3] text-charcoal-700'}`}>{meal}</div>)}
    </div>
  );
}
