import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/utils/cn';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  children: ReactNode;
};

export function Button({ variant = 'primary', className, children, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
        variant === 'primary' && 'bg-charcoal-900 text-white shadow-sm hover:bg-charcoal-800',
        variant === 'secondary' && 'bg-sage-100 text-charcoal-900 hover:bg-sage-200',
        variant === 'ghost' && 'text-charcoal-600 hover:bg-neutral-100 hover:text-charcoal-900',
        variant === 'outline' && 'border border-neutral-200 bg-white text-charcoal-800 hover:border-sage-400 hover:bg-sage-50',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
