import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

export type ModalProps = {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
};

export function Modal({ open, title, description, onClose, children }: ModalProps) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose, open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-charcoal-900/40 p-4 backdrop-blur-sm sm:items-center" role="presentation" onMouseDown={onClose}>
      <div
        className="w-full max-w-lg rounded-[28px] bg-white p-6 shadow-2xl sm:p-8"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 id="modal-title" className="font-display text-2xl font-semibold tracking-tight text-charcoal-900">{title}</h2>
            {description && <p className="mt-2 text-sm leading-6 text-charcoal-500">{description}</p>}
          </div>
          <button aria-label="Close dialog" onClick={onClose} className="rounded-full p-2 text-charcoal-400 transition hover:bg-neutral-100 hover:text-charcoal-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-600">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
