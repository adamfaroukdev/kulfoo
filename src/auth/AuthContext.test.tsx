import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AuthProvider } from '@/auth/AuthProvider';
import { useAuth } from '@/auth/useAuth';
import { authMockState, createMockSession, unsubscribeMock } from '@/test/mocks/supabase';
import { supabase } from '@/test/mocks/supabase';

function AuthStatus() {
  const { user, session, loading, initializationError } = useAuth();

  return (
    <div>
      <p>{loading ? 'Loading session' : user?.email ?? 'Signed out'}</p>
      <p>{session ? 'Session available' : 'No session'}</p>
      {initializationError && <p role="alert">{initializationError}</p>}
    </div>
  );
}

describe('AuthProvider', () => {
  it('initializes the current session and reacts to auth state changes', async () => {
    const session = createMockSession();
    authMockState.session = session;
    const view = render(<AuthProvider><AuthStatus /></AuthProvider>);

    expect(await screen.findByText(session.user.email!)).toBeInTheDocument();
    expect(supabase.auth.getSession).toHaveBeenCalledOnce();

    const nextSession = createMockSession('another@kulfoo.test');
    act(() => authMockState.listener?.('SIGNED_IN', nextSession));
    expect(screen.getByText('another@kulfoo.test')).toBeInTheDocument();

    view.unmount();
    expect(unsubscribeMock).toHaveBeenCalledOnce();
  });

  it('shows a safe message if session initialization fails', async () => {
    supabase.auth.getSession.mockRejectedValue(new Error('Sensitive server detail'));
    render(<AuthProvider><AuthStatus /></AuthProvider>);

    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to verify your session. Please try again.');
    expect(screen.queryByText('Sensitive server detail')).not.toBeInTheDocument();
  });
});
