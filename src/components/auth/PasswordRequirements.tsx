import { Check, Circle } from 'lucide-react';
import { passwordRequirements } from '@/auth/accountDetails';

export function PasswordRequirements({ password }: { password: string }) {
  return (
    <ul aria-label="Password requirements" className="space-y-1.5">
      {passwordRequirements.map(({ id, label, test }) => {
        const satisfied = test(password);
        return (
          <li key={id} className="flex items-center gap-2 text-xs text-charcoal-500">
            {satisfied
              ? <Check size={14} aria-hidden="true" className="text-sage-700" />
              : <Circle size={14} aria-hidden="true" className="text-charcoal-300" />}
            <span>{label}</span>
            <span className="sr-only">{satisfied ? 'satisfied' : 'not satisfied'}</span>
          </li>
        );
      })}
    </ul>
  );
}
