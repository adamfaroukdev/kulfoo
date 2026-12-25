import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/utils/cn';

type MetricCardProps = {
  icon: ReactNode;
  label: string;
  title: string;
  action?: string;
  children: ReactNode;
  className?: string;
  onAction?: () => void;
};

export function MetricCard({ icon, label, title, action, children, className, onAction }: MetricCardProps) {
  return (
    <section className={cn('rounded-[26px] border border-neutral-200/80 bg-white p-5 shadow-[0_8px_30px_rgba(23,26,24,0.03)] sm:p-6', className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sage-100 text-sage-800">{icon}</div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-charcoal-400">{label}</p>
            <h2 className="mt-1 font-display text-lg font-semibold tracking-tight text-charcoal-900">{title}</h2>
          </div>
        </div>
        {action && <button onClick={onAction} className="flex items-center gap-1 text-xs font-semibold text-charcoal-400 transition hover:text-charcoal-900"><span className="hidden sm:inline">{action}</span><ArrowUpRight size={15} /></button>}
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}
