import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

type BadgeProps = {
  children: ReactNode;
  tone?: 'neutral' | 'sage' | 'amber';
  className?: string;
};

export function Badge({ children, tone = 'neutral', className }: BadgeProps) {
  return (
    <span className={cn(
      'inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide',
      tone === 'neutral' && 'bg-neutral-100 text-charcoal-500',
      tone === 'sage' && 'bg-sage-100 text-sage-800',
      tone === 'amber' && 'bg-[#f7ecd7] text-[#966b2b]',
      className,
    )}>
      {children}
    </span>
  );
}
