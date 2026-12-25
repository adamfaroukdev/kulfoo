import { cn } from '@/utils/cn';

type ProgressBarProps = {
  value: number;
  className?: string;
  trackClassName?: string;
};

export function ProgressBar({ value, className, trackClassName }: ProgressBarProps) {
  return (
    <div className={cn('h-2 w-full overflow-hidden rounded-full bg-neutral-100', trackClassName)}>
      <div
        className={cn('h-full rounded-full bg-sage-500 transition-all duration-500', className)}
        style={{ width: `${Math.min(Math.max(value, 0), 100)}%` }}
      />
    </div>
  );
}
