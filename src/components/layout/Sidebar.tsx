import { ChevronLeft, ChevronRight, Leaf, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import logo from '@/assets/KULFOO_Logo_no_bg.png';
import { navigationItems } from '@/data/navigation';
import { cn } from '@/utils/cn';

type SidebarProps = {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
};

export function Sidebar({ collapsed, mobileOpen, onToggleCollapse, onCloseMobile }: SidebarProps) {
  return (
    <>
      {mobileOpen && <button className="fixed inset-0 z-30 bg-charcoal-900/30 lg:hidden" aria-label="Close navigation" onClick={onCloseMobile} />}
      <aside className={cn(
        'fixed inset-y-0 left-0 z-40 flex w-[272px] flex-col border-r border-neutral-200 bg-white px-4 py-5 transition-all duration-300 lg:static lg:z-auto',
        collapsed && 'lg:w-[88px] lg:px-3',
        mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
      )}>
        <div className={cn('flex h-12 items-center px-3', collapsed && 'lg:justify-center lg:px-0')}>
          <NavLink to="/" end aria-label="KULFOO Dashboard" onClick={onCloseMobile}>
            <img src={logo} alt="KULFOO" className={cn('h-auto w-[148px] object-contain', collapsed && 'lg:w-11 lg:object-cover lg:object-left')} />
          </NavLink>
          <button aria-label="Close navigation" onClick={onCloseMobile} className="ml-auto rounded-full p-2 text-charcoal-400 hover:bg-neutral-100 lg:hidden">
            <X size={20} />
          </button>
        </div>

        <div className="mt-8 flex-1">
          <p className={cn('mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-charcoal-400', collapsed && 'lg:text-center lg:px-0 lg:text-[0px] lg:after:text-[10px] lg:after:content-["Menu"]')}>
            Menu
          </p>
          <nav className="space-y-1" aria-label="Primary navigation">
            {navigationItems.map(({ label, href, icon: Icon }) => (
              <NavLink
                key={href}
                to={href}
                end={href === '/'}
                onClick={onCloseMobile}
                title={collapsed ? label : undefined}
                className={({ isActive }) => cn(
                  'group flex min-h-11 items-center gap-3 rounded-2xl px-3 text-sm font-medium transition',
                  isActive ? 'bg-sage-100 text-charcoal-900' : 'text-charcoal-500 hover:bg-neutral-50 hover:text-charcoal-900',
                  collapsed && 'lg:justify-center lg:px-0',
                )}
              >
                <Icon size={18} strokeWidth={1.8} className="shrink-0" />
                <span className={cn('truncate', collapsed && 'lg:hidden')}>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className={cn('mt-6 rounded-[22px] bg-charcoal-900 p-4 text-white', collapsed && 'lg:p-3')}>
          <div className={cn('flex items-start gap-3', collapsed && 'lg:justify-center')}>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sage-400 text-charcoal-900">
              <Leaf size={16} />
            </div>
            <div className={cn(collapsed && 'lg:hidden')}>
              <p className="text-sm font-semibold">Small steps, daily.</p>
              <p className="mt-1 text-xs leading-5 text-white/60">A calmer food routine starts here.</p>
            </div>
          </div>
        </div>

        <button
          onClick={onToggleCollapse}
          className="mt-4 hidden min-h-10 items-center justify-center gap-2 rounded-xl text-xs font-semibold text-charcoal-400 transition hover:bg-neutral-100 hover:text-charcoal-900 lg:flex"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={16} /> : <><ChevronLeft size={16} /> Collapse menu</>}
        </button>
      </aside>
    </>
  );
}
