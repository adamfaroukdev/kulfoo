import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { AuthProvider } from '@/auth/AuthProvider';
import { TopBar } from '@/components/layout/TopBar';
import { OnboardingProvider } from '@/onboarding/OnboardingProvider';
import { authMockState, createMockSession, databaseMockState, supabase } from '@/test/mocks/supabase';

function renderTopBar() {
  return render(
    <AuthProvider>
      <OnboardingProvider>
        <TopBar onOpenMobileMenu={() => {}} />
      </OnboardingProvider>
    </AuthProvider>,
  );
}

describe('top bar dropdowns', () => {
  it('toggles notifications and keeps them open when interacting inside', async () => {
    const user = userEvent.setup();
    renderTopBar();

    const trigger = screen.getByRole('button', { name: 'Open notifications' });
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await user.click(within(screen.getByRole('region', { name: 'Notifications' })).getByText('Tomatoes need attention'));
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await user.click(trigger);
    expect(screen.queryByRole('region', { name: 'Notifications' })).not.toBeInTheDocument();
  });

  it('closes the notification and profile dropdowns when clicking outside', async () => {
    const user = userEvent.setup();
    renderTopBar();

    const notificationTrigger = screen.getByRole('button', { name: 'Open notifications' });
    await user.click(notificationTrigger);
    await user.click(document.body);
    expect(notificationTrigger).toHaveAttribute('aria-expanded', 'false');

    const profileTrigger = screen.getByRole('button', { name: 'Open profile menu' });
    await user.click(profileTrigger);
    await user.click(document.body);
    expect(profileTrigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens the profile menu and closes the other dropdown when switching', async () => {
    const user = userEvent.setup();
    renderTopBar();

    const notificationTrigger = screen.getByRole('button', { name: 'Open notifications' });
    const profileTrigger = screen.getByRole('button', { name: 'Open profile menu' });

    await user.click(notificationTrigger);
    await user.click(profileTrigger);
    expect(notificationTrigger).toHaveAttribute('aria-expanded', 'false');
    expect(profileTrigger).toHaveAttribute('aria-expanded', 'true');

    await user.click(notificationTrigger);
    expect(profileTrigger).toHaveAttribute('aria-expanded', 'false');
    expect(notificationTrigger).toHaveAttribute('aria-expanded', 'true');
  });

  it('closes the active dropdown when Escape is pressed', async () => {
    const user = userEvent.setup();
    renderTopBar();

    const notificationTrigger = screen.getByRole('button', { name: 'Open notifications' });
    await user.click(notificationTrigger);
    await user.keyboard('{Escape}');
    expect(notificationTrigger).toHaveAttribute('aria-expanded', 'false');

    const profileTrigger = screen.getByRole('button', { name: 'Open profile menu' });
    await user.click(profileTrigger);
    await user.keyboard('{Escape}');
    expect(profileTrigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('signs out through Supabase from the profile menu', async () => {
    const user = userEvent.setup();
    authMockState.session = createMockSession();
    databaseMockState.rows.profiles = {
      id: 'mock-user-id',
      display_name: 'Adam Farouk',
      first_name: 'Adam',
      last_name: 'Farouk',
    };
    renderTopBar();

    expect(await screen.findByText('Adam Farouk')).toBeInTheDocument();
    expect(screen.getByText('AF')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Open profile menu' }));
    await user.click(screen.getByRole('button', { name: 'Sign out' }));

    expect(supabase.auth.signOut).toHaveBeenCalledOnce();
    expect(await screen.findByText('Account')).toBeInTheDocument();
  });
});
