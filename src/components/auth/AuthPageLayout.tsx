import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import logo from '@/assets/KULFOO_Logo_no_bg.png';

type AuthPageLayoutProps = {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
};

export function AuthPageLayout({ title, description, children, footer }: AuthPageLayoutProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f8f5] px-5 py-10">
      <section className="w-full max-w-md rounded-[28px] border border-neutral-200/80 bg-white p-6 shadow-[0_12px_40px_rgba(23,26,24,0.04)] sm:p-9">
        <Link to="/login" aria-label="KULFOO" className="inline-flex">
          <img src={logo} alt="KULFOO" className="h-auto w-36 object-contain" />
        </Link>
        <h1 className="mt-8 font-display text-3xl font-semibold tracking-tight text-charcoal-900">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-charcoal-500">{description}</p>
        <div className="mt-7">{children}</div>
        <div className="mt-6 border-t border-neutral-100 pt-5 text-center text-sm text-charcoal-500">{footer}</div>
      </section>
    </main>
  );
}
