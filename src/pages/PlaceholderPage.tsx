import { ArrowLeft, ArrowUpRight, Leaf } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { navigationItems } from '@/data/navigation';

export function PlaceholderPage() {
  const location = useLocation();
  const page = navigationItems.find((item) => item.href === location.pathname) ?? navigationItems[1];

  return (
    <div className="flex min-h-[calc(100vh-160px)] items-center justify-center py-10">
      <section className="w-full max-w-2xl rounded-[32px] border border-neutral-200/80 bg-white p-8 text-center shadow-[0_12px_40px_rgba(23,26,24,0.04)] sm:p-14">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-sage-100 text-sage-800"><Leaf size={27} strokeWidth={1.6} /></div>
        <div className="mt-6 flex items-center justify-center gap-2"><Badge tone="sage">Coming next</Badge><span className="text-xs text-charcoal-400">{page.label}</span></div>
        <h1 className="mt-4 font-display text-4xl font-semibold tracking-[-0.04em] text-charcoal-900">A calmer way to {page.description.toLowerCase()}</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-charcoal-500">This space is intentionally reserved for the next KULFOO release. Your foundation is ready for it when you are.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3"><Link to="/"><Button variant="secondary"><ArrowLeft size={16} /> Back to dashboard</Button></Link><Button variant="outline" onClick={() => window.alert('This preview is coming in a future KULFOO release.')}>What&apos;s planned <ArrowUpRight size={16} /></Button></div>
      </section>
    </div>
  );
}
