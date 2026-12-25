import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthProvider } from '@/auth/AuthProvider';
import { OnboardingProvider } from '@/onboarding/OnboardingProvider';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { authMockState, createMockSession, databaseMockState } from '@/test/mocks/supabase';
import { supabase } from '@/test/mocks/supabase';

function LoginDestination() {
  const location = useLocation();
  const state = location.state as { from?: { pathname?: string; search?: string; hash?: string } } | null;
  const from = state?.from;
  return <p>Sign in for {from ? `${from.pathname ?? ''}${from.search ?? ''}${from.hash ?? ''}` : 'dashboard'}</p>;
}

function ProtectedTestRoutes() {
  return (
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route path="/private" element={<p>Protected content</p>} />
      </Route>
      <Route path="/login" element={<LoginDestination />} />
    </Routes>
  );
}

function renderProtectedRoutes(initialEntries: string[]) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <AuthProvider>
        <OnboardingProvider><ProtectedTestRoutes /></OnboardingProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('ProtectedRoute', () => {
  it('shows a loading state while the session is being checked', async () => {
    let resolveSession: ((result: { data: { session: null }; error: null }) => void) | undefined;
    supabase.auth.getSession.mockImplementation(() => new Promise((resolve) => {
      resolveSession = resolve;
    }));

    renderProtectedRoutes(['/private']);

    expect(screen.getByRole('status')).toHaveTextContent('Checking your session');
    resolveSession?.({ data: { session: null }, error: null });
    expect(await screen.findByText('Sign in for /private')).toBeInTheDocument();
  });

  it('redirects signed-out users to login while preserving their destination', async () => {
    renderProtectedRoutes(['/private?view=week#today']);

    expect(await screen.findByText('Sign in for /private?view=week#today')).toBeInTheDocument();
  });

  it('renders protected content for an authenticated user', async () => {
    const session = createMockSession();
    authMockState.session = session;
    databaseMockState.rows.profiles = { id: session.user.id, display_name: null };
    databaseMockState.rows.user_preferences = {
      user_id: session.user.id,
      goals: [],
      cuisines: [],
      disliked_ingredients: [],
      dietary_preferences: [],
      cooking_time_minutes: null,
      onboarding_status: 'completed',
      onboarding_step: 'complete',
    };
    renderProtectedRoutes(['/private']);

    expect(await screen.findByText('Protected content')).toBeInTheDocument();
  });
});
