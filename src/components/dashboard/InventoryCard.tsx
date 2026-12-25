import { ArrowUpRight, CircleAlert, Refrigerator } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { InventoryItem } from '@/types';
import { MetricCard } from '@/components/dashboard/MetricCard';

type InventoryCardProps = {
  inventory: InventoryItem[];
  onOpenIngredient: () => void;
};

export function InventoryCard({ inventory, onOpenIngredient }: InventoryCardProps) {
  const attentionItems = inventory.filter((item) => item.status === 'soon');

  return (
    <MetricCard icon={<Refrigerator size={19} />} label="Kitchen inventory" title={`${inventory.length} ingredients ready`} action="Add" onAction={onOpenIngredient}>
      <div className="space-y-2">
        {inventory.slice(-4).reverse().map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl px-2 py-2 transition hover:bg-neutral-50">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f1f3ed] text-xs font-semibold text-charcoal-600">{item.name.slice(0, 1)}</span>
              <div className="min-w-0"><p className="truncate text-sm font-semibold text-charcoal-800">{item.name}</p><p className="text-[11px] text-charcoal-400">{item.quantity} · {item.location}</p></div>
            </div>
            {item.expiry && <span className={item.status === 'soon' ? 'shrink-0 text-[11px] font-semibold text-[#a27637]' : 'shrink-0 text-[11px] text-charcoal-400'}>{item.expiry}</span>}
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between rounded-2xl bg-[#fbf5e9] px-3 py-3">
        <div className="flex items-center gap-2"><CircleAlert size={16} className="text-[#a27637]" /><span className="text-xs font-medium text-[#795a2d]">{attentionItems.length} ingredient needs attention</span></div>
        <Link to="/kitchen" aria-label="Open kitchen inventory" className="rounded-full p-1 text-[#795a2d] transition hover:bg-[#f5e9d4]"><ArrowUpRight size={15} /></Link>
      </div>
    </MetricCard>
  );
}
