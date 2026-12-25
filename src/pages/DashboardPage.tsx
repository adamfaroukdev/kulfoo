import { Droplets, Flame, Utensils, Wheat } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { BudgetCard } from '@/components/dashboard/BudgetCard';
import { InventoryCard } from '@/components/dashboard/InventoryCard';
import { QuickActions } from '@/components/dashboard/QuickActions';
import { WeeklyMealPreview } from '@/components/dashboard/WeeklyMealPreview';
import { hydrationSummary, nutritionSummary } from '@/data/mockData';
import { useOnboarding } from '@/onboarding/useOnboarding';
import type { InventoryItem, QuickActionKind } from '@/types';

type DashboardPageProps = {
  inventory: InventoryItem[];
  onOpenQuickAction: (kind: QuickActionKind) => void;
};

export function DashboardPage({ inventory, onOpenQuickAction }: DashboardPageProps) {
  const navigate = useNavigate();
  const { data } = useOnboarding();

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2"><p className="text-[11px] font-bold uppercase tracking-[0.18em] text-sage-800">Tuesday, 13 October</p><Badge>Sample dashboard</Badge></div>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.04em] text-charcoal-900 sm:text-5xl">
            Good morning{data.firstName ? `, ${data.firstName}` : ''}!
          </h1>
          <p className="mt-3 max-w-lg text-base leading-7 text-charcoal-500">Let&apos;s make your food routine work better for you.</p>
        </div>
        <Button onClick={() => onOpenQuickAction('plan')}><Utensils size={17} /> Plan my meals</Button>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between"><div><p className="text-[11px] font-bold uppercase tracking-[0.16em] text-charcoal-400">Your day, at a glance</p><h2 className="mt-1 font-display text-xl font-semibold tracking-tight text-charcoal-900">Daily overview</h2></div><p className="hidden text-xs text-charcoal-400 sm:block">All figures shown are demonstration data.</p></div>
        <div className="grid gap-4 xl:grid-cols-4 md:grid-cols-2">
          <MetricCard icon={<Flame size={19} />} label="Nutrition" title="A balanced start" action="Details" onAction={() => navigate('/nutrition')}>
            <div className="grid grid-cols-2 gap-x-4 gap-y-5">
              <NutritionStat label="Calories" value={nutritionSummary.calories.value} target={nutritionSummary.calories.target} progress={nutritionSummary.calories.progress} />
              <NutritionStat label="Protein" value={nutritionSummary.protein.value} target={nutritionSummary.protein.target} progress={nutritionSummary.protein.progress} />
              <NutritionStat label="Carbs" value={nutritionSummary.carbs.value} target={nutritionSummary.carbs.target} progress={nutritionSummary.carbs.progress} />
              <NutritionStat label="Fat" value={nutritionSummary.fat.value} target={nutritionSummary.fat.target} progress={nutritionSummary.fat.progress} />
            </div>
          </MetricCard>
          <MetricCard icon={<Wheat size={19} />} label="Hydration" title="Keep it flowing">
            <div className="flex items-end justify-between"><div><p className="font-display text-3xl font-semibold tracking-tight text-charcoal-900">{hydrationSummary.consumed}</p><p className="mt-1 text-xs text-charcoal-500">of {hydrationSummary.target} daily target</p></div><span className="text-sm font-semibold text-sage-800">{hydrationSummary.progress}%</span></div>
            <ProgressBar value={hydrationSummary.progress} className="mt-6" />
            <div className="mt-5 flex items-center gap-2 text-xs text-charcoal-400"><Droplets size={14} className="text-sage-700" /> 3 glasses remaining</div>
          </MetricCard>
          <BudgetCard onOpenGroceries={() => onOpenQuickAction('groceries')} />
          <InventoryCard inventory={inventory} onOpenIngredient={() => onOpenQuickAction('ingredient')} />
        </div>
      </section>

      <WeeklyMealPreview onOpenPlanner={() => onOpenQuickAction('plan')} />
      <QuickActions onOpen={onOpenQuickAction} />
    </div>
  );
}

type NutritionStatProps = { label: string; value: string; target: string; progress: number };

function NutritionStat({ label, value, target, progress }: NutritionStatProps) {
  return <div><div className="flex items-baseline justify-between gap-2"><p className="text-xs font-semibold text-charcoal-600">{label}</p><span className="text-[10px] text-charcoal-400">{progress}%</span></div><p className="mt-1 text-lg font-semibold text-charcoal-900">{value}</p><p className="text-[10px] text-charcoal-400">of {target}</p><ProgressBar value={progress} className="mt-2 h-1.5" /></div>;
}
