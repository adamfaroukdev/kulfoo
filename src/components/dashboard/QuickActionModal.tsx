import { useState, type FormEvent } from 'react';
import { CalendarDays, Check, CirclePlus, ShoppingBasket } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import type { InventoryItem, QuickActionKind } from '@/types';

type QuickActionModalProps = {
  kind: QuickActionKind | null;
  onClose: () => void;
  onAddIngredient: (item: InventoryItem) => void;
};

type FormState = { name: string; detail: string; location: string };

const config: Record<QuickActionKind, { title: string; description: string; icon: typeof CalendarDays; submitLabel: string }> = {
  plan: { title: 'Start a meal plan', description: 'Add one idea to your week and build from there.', icon: CalendarDays, submitLabel: 'Add to my week' },
  groceries: { title: 'Add to groceries', description: 'Keep a simple list of what you want to pick up next.', icon: ShoppingBasket, submitLabel: 'Add to list' },
  ingredient: { title: 'Add an ingredient', description: 'Keep your kitchen view close to reality.', icon: CirclePlus, submitLabel: 'Add ingredient' },
};

export function QuickActionModal({ kind, onClose, onAddIngredient }: QuickActionModalProps) {
  const [form, setForm] = useState<FormState>({ name: '', detail: '', location: 'Fridge' });
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const activeConfig = kind ? config[kind] : null;
  const Icon = activeConfig?.icon ?? CalendarDays;

  const handleClose = () => {
    setForm({ name: '', detail: '', location: 'Fridge' });
    setError('');
    setSubmitted(false);
    onClose();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.name.trim()) {
      setError('Add a name before saving.');
      return;
    }

    if (kind === 'ingredient') {
      onAddIngredient({ id: Date.now(), name: form.name.trim(), quantity: form.detail.trim() || '1 item', location: form.location, status: 'fresh' });
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <Modal open={Boolean(kind)} title={activeConfig?.title ?? ''} description={activeConfig?.description} onClose={handleClose}>
      {submitted ? (
        <div className="rounded-2xl bg-sage-50 p-5 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sage-200 text-sage-800"><Check size={22} /></div>
          <h3 className="mt-4 font-display text-lg font-semibold text-charcoal-900">Saved for this demo</h3>
          <p className="mt-2 text-sm leading-6 text-charcoal-500">Your update is reflected locally for this session.</p>
          <Button className="mt-5" onClick={handleClose}>Done</Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex items-center gap-3 rounded-2xl bg-[#f5f7f3] p-4"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-sage-800"><Icon size={19} /></span><p className="text-sm leading-5 text-charcoal-600">This is sample data for exploring the KULFOO experience.</p></div>
          <label className="block"><span className="mb-2 block text-sm font-semibold text-charcoal-800">{kind === 'plan' ? 'Meal idea' : kind === 'groceries' ? 'Grocery item' : 'Ingredient name'}</span><input autoFocus value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder={kind === 'plan' ? 'e.g. Vegetable couscous' : kind === 'groceries' ? 'e.g. Fresh coriander' : 'e.g. Chickpeas'} className="field" /></label>
          <label className="block"><span className="mb-2 block text-sm font-semibold text-charcoal-800">{kind === 'plan' ? 'A note' : 'Quantity'}</span><input value={form.detail} onChange={(event) => setForm((current) => ({ ...current, detail: event.target.value }))} placeholder={kind === 'plan' ? 'Optional note for this meal' : 'e.g. 500 g'} className="field" /></label>
          {kind === 'ingredient' && <label className="block"><span className="mb-2 block text-sm font-semibold text-charcoal-800">Storage location</span><select value={form.location} onChange={(event) => setForm((current) => ({ ...current, location: event.target.value }))} className="field"><option>Fridge</option><option>Pantry</option><option>Freezer</option></select></label>}
          {error && <p className="text-sm font-medium text-[#a14f45]" role="alert">{error}</p>}
          <div className="flex justify-end gap-3 border-t border-neutral-100 pt-5"><Button type="button" variant="ghost" onClick={handleClose}>Cancel</Button><Button type="submit">{activeConfig?.submitLabel}</Button></div>
        </form>
      )}
    </Modal>
  );
}
