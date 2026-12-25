import { CalendarPlus, CirclePlus, ShoppingBasket } from 'lucide-react';
import type { QuickActionKind } from '@/types';
import { cn } from '@/utils/cn';

type QuickActionsProps = {
  onOpen: (kind: QuickActionKind) => void;
};

const actions: Array<{ kind: QuickActionKind; label: string; detail: string; icon: typeof CalendarPlus; className: string }> = [
  { kind: 'plan', label: 'Plan meals', detail: 'Shape your week', icon: CalendarPlus, className: 'bg-[#e6eee2] text-[#4c6548]' },
  { kind: 'groceries', label: 'Add groceries', detail: 'Keep your list current', icon: ShoppingBasket, className: 'bg-[#f4eadb] text-[#91692e]' },
  { kind: 'ingredient', label: 'Add ingredients', detail: 'Know what you have', icon: CirclePlus, className: 'bg-[#e6e9e9] text-[#4d5c5c]' },
];

export function QuickActions({ onOpen }: QuickActionsProps) {
  return (
    <section>
      <div className="mb-4 flex items-end justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-charcoal-400">Shortcuts</p>
          <h2 className="mt-1 font-display text-xl font-semibold tracking-tight text-charcoal-900">Make a quick update</h2>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {actions.map(({ kind, label, detail, icon: Icon, className }) => (
          <button key={kind} onClick={() => onOpen(kind)} className="group flex items-center gap-3 rounded-2xl border border-neutral-200/80 bg-white p-3 text-left transition duration-200 hover:-translate-y-0.5 hover:border-sage-300 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-600 focus-visible:ring-offset-2">
            <span className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition group-hover:scale-105', className)}><Icon size={19} strokeWidth={1.8} /></span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-charcoal-900">{label}</span>
              <span className="mt-0.5 block truncate text-xs text-charcoal-400">{detail}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
