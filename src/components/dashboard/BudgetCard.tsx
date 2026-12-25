import { ArrowUpRight, WalletCards } from 'lucide-react';
import { budgetSummary } from '@/data/mockData';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Badge } from '@/components/ui/Badge';

type BudgetCardProps = {
  onOpenGroceries: () => void;
};

export function BudgetCard({ onOpenGroceries }: BudgetCardProps) {
  return (
    <MetricCard icon={<WalletCards size={19} />} label="Weekly grocery budget" title="Spend with intention" action="Update" onAction={onOpenGroceries}>
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="font-display text-3xl font-semibold tracking-tight text-charcoal-900">{budgetSummary.spent} <span className="text-base font-medium text-charcoal-400">MAD</span></p>
          <p className="mt-1 text-xs text-charcoal-500">of {budgetSummary.budget} MAD planned</p>
        </div>
        <Badge tone="sage">{budgetSummary.remaining} MAD left</Badge>
      </div>
      <ProgressBar value={budgetSummary.progress} className="mt-5" />
      <div className="mt-3 flex justify-between text-xs text-charcoal-400"><span>0 MAD</span><span>{budgetSummary.progress}% used</span><span>{budgetSummary.budget} MAD</span></div>
      <p className="mt-5 flex items-center gap-1 text-xs leading-5 text-charcoal-400"><ArrowUpRight size={14} className="text-sage-700" /> Demonstration figures, not connected to real spending.</p>
    </MetricCard>
  );
}
