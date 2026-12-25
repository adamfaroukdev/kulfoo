import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthProvider } from '@/auth/AuthProvider';
import { LoginPage } from '@/pages/LoginPage';
import { SignupPage } from '@/pages/SignupPage';
import { authMockState, createMockSession, supabase } from '@/test/mocks/supabase';

function renderLoginPage(state?: unknown) {
  return render(
    <MemoryRouter initialEntries={[state ? { pathname: '/login', state } : '/login']}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<p>Signed-in destination</p>} />
          <Route path="/nutrition" element={<p>Requested destination</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

function renderSignupPage() {
  return render(
    <MemoryRouter initialEntries={['/signup']}>
      <AuthProvider>
        <Routes>
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/" element={<p>Signed-in destination</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('authentication pages', () => {
  it('signs in and navigates to the authenticated destination', async () => {
    const user = userEvent.setup();
    renderLoginPage({ from: { pathname: '/nutrition', search: '?section=goals', hash: '#protein' } });
    await screen.findByRole('heading', { name: 'Welcome back' });

    authMockState.session = createMockSession();
    await user.type(screen.getByRole('textbox', { name: 'Email address' }), 'person@kulfoo.test');
    await user.type(screen.getByLabelText('Password'), 'secure-password');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Requested destination')).toBeInTheDocument();
    expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'person@kulfoo.test',
      password: 'secure-password',
    });
  });

  it('displays a generic sign-in error instead of exposing Supabase details', async () => {
    const user = userEvent.setup();
    supabase.auth.signInWithPassword.mockResolvedValue({
      data: { session: null, user: null },
      error: new Error('Sensitive authentication response'),
    });
    renderLoginPage();
    await screen.findByRole('heading', { name: 'Welcome back' });

    await user.type(screen.getByRole('textbox', { name: 'Email address' }), 'person@kulfoo.test');
    await user.type(screen.getByLabelText('Password'), 'wrong-password');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to sign in. Check your email and password and try again.');
    expect(screen.queryByText('Sensitive authentication response')).not.toBeInTheDocument();
  });

  it('validates missing signup fields accessibly', async () => {
    const user = userEvent.setup();
    renderSignupPage();
    await screen.findByRole('heading', { name: 'Create your account' });

    await user.click(screen.getByRole('button', { name: 'Create account' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Enter your email and password.');
  });

  it('creates an account and reports when email confirmation is required', async () => {
    const user = userEvent.setup();
    renderSignupPage();
    await screen.findByRole('heading', { name: 'Create your account' });

    await user.type(screen.getByRole('textbox', { name: 'Email address' }), 'person@kulfoo.test');
    await user.type(screen.getByLabelText('Password'), 'secure-password');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Check your email for a confirmation link.');
    await waitFor(() => {
      expect(supabase.auth.signUp).toHaveBeenCalledWith({
        email: 'person@kulfoo.test',
        password: 'secure-password',
        options: { emailRedirectTo: 'http://localhost:3000/auth/callback' },
      });
    });
  });
});
