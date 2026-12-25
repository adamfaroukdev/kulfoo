import { Bell, ChevronDown, Menu, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { notifications } from '@/data/mockData';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/utils/cn';
import { useAuth } from '@/auth/useAuth';
import { useOnboarding } from '@/onboarding/useOnboarding';

type TopBarProps = {
  onOpenMobileMenu: () => void;
};

export function TopBar({ onOpenMobileMenu }: TopBarProps) {
  const { signOut } = useAuth();
  const { data } = useOnboarding();
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const notificationTriggerRef = useRef<HTMLButtonElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const profileTriggerRef = useRef<HTMLButtonElement>(null);
  const currentDate = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  const profileName = [data.firstName, data.lastName].filter(Boolean).join(' ') || data.displayName || 'Account';
  const profileInitials = [data.firstName, data.lastName]
    .filter(Boolean)
    .map((name) => name[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'A';

  const handleSignOut = async () => {
    setSigningOut(true);
    setSignOutError(null);
    const result = await signOut();
    setSigningOut(false);

    if (result.error) {
      setSignOutError(result.error);
    } else {
      setProfileOpen(false);
    }
  };

  useEffect(() => {
    if (!notificationOpen && !profileOpen) return;

    const closeOnOutsidePointer = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;

      if (notificationOpen && !notificationRef.current?.contains(target)) {
        setNotificationOpen(false);
      }
      if (profileOpen && !profileRef.current?.contains(target)) {
        setProfileOpen(false);
      }
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;

      if (notificationOpen) {
        setNotificationOpen(false);
        notificationTriggerRef.current?.focus();
      } else if (profileOpen) {
        setProfileOpen(false);
        profileTriggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', closeOnOutsidePointer);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointer);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [notificationOpen, profileOpen]);

  return (
    <header className="relative flex min-h-[76px] items-center justify-between border-b border-neutral-200/80 bg-[#f7f8f5]/90 px-5 py-4 sm:px-8 lg:px-10">
      <div className="flex items-center gap-3">
        <button aria-label="Open navigation" onClick={onOpenMobileMenu} className="rounded-full p-2 text-charcoal-600 hover:bg-white lg:hidden">
          <Menu size={22} />
        </button>
        <div>
          <p className="hidden text-sm font-medium text-charcoal-500 sm:block">Today</p>
          <p className="text-sm font-semibold text-charcoal-900">{currentDate}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button aria-label="Search" className="hidden rounded-full p-2.5 text-charcoal-500 transition hover:bg-white hover:text-charcoal-900 sm:block">
          <Search size={19} strokeWidth={1.8} />
        </button>
        <div ref={notificationRef} className="static sm:relative">
          <button ref={notificationTriggerRef} aria-label={notificationOpen ? 'Close notifications' : 'Open notifications'} aria-expanded={notificationOpen} aria-controls="notification-dropdown" onClick={() => { setNotificationOpen((value) => !value); setProfileOpen(false); }} className="relative rounded-full p-2.5 text-charcoal-500 transition hover:bg-white hover:text-charcoal-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-600">
            <Bell size={19} strokeWidth={1.8} />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#b8863b] ring-2 ring-[#f7f8f5]" />
          </button>
          {notificationOpen && (
            <div id="notification-dropdown" role="region" aria-label="Notifications" className="absolute left-4 right-4 top-full z-20 w-auto rounded-2xl border border-neutral-200 bg-white p-2 shadow-xl sm:left-auto sm:right-0 sm:top-12 sm:w-[min(340px,calc(100vw-32px))]">
              <div className="flex items-center justify-between px-3 py-2">
                <p className="text-sm font-semibold text-charcoal-900">Notifications</p>
                <Badge tone="sage">3 updates</Badge>
              </div>
              <div className="divide-y divide-neutral-100">
                {notifications.map((notification) => (
                  <div key={notification.id} className="flex gap-3 rounded-xl px-3 py-3 transition hover:bg-neutral-50">
                    <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', notification.tone === 'amber' && 'bg-[#b8863b]', notification.tone === 'sage' && 'bg-sage-500', notification.tone === 'charcoal' && 'bg-charcoal-500')} />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-charcoal-800">{notification.title}</p>
                      <p className="mt-0.5 text-xs leading-5 text-charcoal-500">{notification.detail}</p>
                      <p className="mt-1 text-[11px] text-charcoal-400">{notification.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div ref={profileRef} className="relative ml-1 border-l border-neutral-200 pl-3 sm:ml-2 sm:pl-4">
          <button ref={profileTriggerRef} aria-label={profileOpen ? 'Close profile menu' : 'Open profile menu'} aria-expanded={profileOpen} aria-controls="profile-dropdown" onClick={() => { setProfileOpen((value) => !value); setNotificationOpen(false); }} className="flex items-center gap-2 rounded-full p-1 transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-600">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-charcoal-900 text-xs font-bold text-white">{profileInitials}</span>
            <span className="hidden text-left sm:block">
              <span className="block max-w-36 truncate text-xs font-semibold text-charcoal-900">{profileName}</span>
              <span className="block text-[11px] text-charcoal-400">Personal space</span>
            </span>
            <ChevronDown size={15} className="hidden text-charcoal-400 sm:block" />
          </button>
          {profileOpen && (
            <div id="profile-dropdown" role="group" aria-label="Profile options" className="absolute right-0 top-12 z-20 w-48 rounded-2xl border border-neutral-200 bg-white p-2 shadow-xl">
              <button className="w-full rounded-xl px-3 py-2 text-left text-sm text-charcoal-700 hover:bg-neutral-50">View profile</button>
              <button className="w-full rounded-xl px-3 py-2 text-left text-sm text-charcoal-700 hover:bg-neutral-50">Preferences</button>
              <div className="my-1 border-t border-neutral-100" />
              {signOutError && <p role="alert" className="px-3 py-2 text-xs text-[#a14f45]">{signOutError}</p>}
              <button onClick={handleSignOut} disabled={signingOut} className="w-full rounded-xl px-3 py-2 text-left text-sm text-charcoal-500 hover:bg-neutral-50 disabled:opacity-60">
                {signingOut ? 'Signing out…' : 'Sign out'}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
