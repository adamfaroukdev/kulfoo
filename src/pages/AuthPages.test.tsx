import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthProvider } from '@/auth/AuthProvider';
import { privacyVersion, termsVersion } from '@/auth/accountDetails';
import { LoginPage } from '@/pages/LoginPage';
import { SignupPage } from '@/pages/SignupPage';
import { authMockState, createMockSession, supabase } from '@/test/mocks/supabase';

function renderLoginPage(state?: unknown, initialEntry = '/login') {
  return render(
    <MemoryRouter initialEntries={[state ? { pathname: initialEntry, state } : initialEntry]}>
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

async function fillValidSignup(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByRole('textbox', { name: 'First name' }), 'Adam');
  await user.type(screen.getByRole('textbox', { name: 'Last name' }), 'Farouk');
  await user.type(screen.getByRole('textbox', { name: 'Email address' }), 'person@kulfoo.test');
  await user.type(screen.getByLabelText('Password', { selector: 'input' }), 'Securepass1');
  await user.type(screen.getByLabelText('Confirm password'), 'Securepass1');
  await user.click(screen.getByRole('checkbox'));
}

describe('authentication pages', () => {
  it('signs in and navigates to the authenticated destination', async () => {
    const user = userEvent.setup();
    renderLoginPage({ from: { pathname: '/nutrition', search: '?section=goals', hash: '#protein' } });
    await screen.findByRole('heading', { name: 'Welcome back' });

    authMockState.session = createMockSession();
    await user.type(screen.getByRole('textbox', { name: 'Email address' }), 'person@kulfoo.test');
    await user.type(screen.getByLabelText('Password', { selector: 'input' }), 'secure-password');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Requested destination')).toBeInTheDocument();
    expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'person@kulfoo.test',
      password: 'secure-password',
    });
  });

  it('displays a generic credential error instead of exposing Supabase details', async () => {
    const user = userEvent.setup();
    supabase.auth.signInWithPassword.mockResolvedValue({
      data: { session: null, user: null },
      error: new Error('Sensitive authentication response'),
    });
    renderLoginPage();
    await screen.findByRole('heading', { name: 'Welcome back' });

    await user.type(screen.getByRole('textbox', { name: 'Email address' }), 'person@kulfoo.test');
    await user.type(screen.getByLabelText('Password', { selector: 'input' }), 'wrong-password');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Email or password is incorrect.');
    expect(screen.queryByText('Sensitive authentication response')).not.toBeInTheDocument();
  });

  it('validates sign-in email before calling Supabase and provides password visibility control', async () => {
    const user = userEvent.setup();
    renderLoginPage();
    await screen.findByRole('heading', { name: 'Welcome back' });
    const password = screen.getByLabelText('Password', { selector: 'input' });

    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(password).toHaveAttribute('type', 'text');
    await user.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(password).toHaveAttribute('type', 'password');
    expect(screen.getByRole('link', { name: 'Forgot password?' })).toHaveAttribute('href', '/forgot-password');

    await user.type(screen.getByRole('textbox', { name: 'Email address' }), 'not-an-email');
    await user.type(password, 'password');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid email address.');
    expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled();
  });

  it('shows the in-progress sign-in state while Supabase is responding', async () => {
    const user = userEvent.setup();
    let resolveSignIn: ((response: Awaited<ReturnType<typeof supabase.auth.signInWithPassword>>) => void) | undefined;
    supabase.auth.signInWithPassword.mockImplementation(() => new Promise((resolve) => { resolveSignIn = resolve; }));
    renderLoginPage();
    await screen.findByRole('heading', { name: 'Welcome back' });
    await user.type(screen.getByRole('textbox', { name: 'Email address' }), 'person@kulfoo.test');
    await user.type(screen.getByLabelText('Password', { selector: 'input' }), 'secure-password');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(screen.getByRole('button', { name: 'Signing in…' })).toBeDisabled();
    await act(async () => {
      resolveSignIn?.({ data: { session: null, user: null }, error: new Error('invalid') });
    });
  });

  it.each([
    ['first name', 'First name', 'Enter your first name.'],
    ['last name', 'Last name', 'Enter your last name.'],
  ])('validates a missing %s', async (_field, label, message) => {
    const user = userEvent.setup();
    renderSignupPage();
    await screen.findByRole('heading', { name: 'Create your account' });
    await fillValidSignup(user);
    await user.clear(screen.getByRole('textbox', { name: label }));
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(screen.getByText(message)).toBeInTheDocument();
    expect(supabase.auth.signUp).not.toHaveBeenCalled();
  });

  it('validates email format before signup', async () => {
    const user = userEvent.setup();
    renderSignupPage();
    await screen.findByRole('heading', { name: 'Create your account' });
    await user.type(screen.getByRole('textbox', { name: 'First name' }), 'Adam');
    await user.type(screen.getByRole('textbox', { name: 'Last name' }), 'Farouk');
    await user.type(screen.getByRole('textbox', { name: 'Email address' }), 'bad-address');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
    expect(supabase.auth.signUp).not.toHaveBeenCalled();
  });

  it.each([
    ['shorter than 8 characters', 'Abc123'],
    ['without a lowercase letter', 'SECURE123'],
    ['without an uppercase letter', 'secure123'],
    ['without a digit', 'Securepass'],
  ])('rejects a password %s', async (_description, password) => {
    const user = userEvent.setup();
    renderSignupPage();
    await screen.findByRole('heading', { name: 'Create your account' });
    await user.type(screen.getByRole('textbox', { name: 'First name' }), 'Adam');
    await user.type(screen.getByRole('textbox', { name: 'Last name' }), 'Farouk');
    await user.type(screen.getByRole('textbox', { name: 'Email address' }), 'person@kulfoo.test');
    await user.type(screen.getByLabelText('Password', { selector: 'input' }), password);
    await user.type(screen.getByLabelText('Confirm password'), password);
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Meet all of the password requirements.');
    expect(supabase.auth.signUp).not.toHaveBeenCalled();
  });

  it('rejects a password mismatch and missing policy acceptance', async () => {
    const user = userEvent.setup();
    renderSignupPage();
    await screen.findByRole('heading', { name: 'Create your account' });
    await user.type(screen.getByRole('textbox', { name: 'First name' }), 'Adam');
    await user.type(screen.getByRole('textbox', { name: 'Last name' }), 'Farouk');
    await user.type(screen.getByRole('textbox', { name: 'Email address' }), 'person@kulfoo.test');
    await user.type(screen.getByLabelText('Password', { selector: 'input' }), 'Securepass1');
    await user.type(screen.getByLabelText('Confirm password'), 'Different1');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(screen.getByText('Passwords do not match.')).toBeInTheDocument();
    expect(screen.getByText('You must agree to the Terms of Service and Privacy Policy.')).toBeInTheDocument();
    expect(supabase.auth.signUp).not.toHaveBeenCalled();
  });

  it('creates an account and includes profile and policy versions in signup metadata', async () => {
    const user = userEvent.setup();
    renderSignupPage();
    await screen.findByRole('heading', { name: 'Create your account' });
    await fillValidSignup(user);
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Check your email for a confirmation link.');
    expect(supabase.auth.signUp).toHaveBeenCalledWith({
      email: 'person@kulfoo.test',
      password: 'Securepass1',
      options: {
        emailRedirectTo: 'http://localhost:3000/auth/callback',
        data: {
          first_name: 'Adam',
          last_name: 'Farouk',
          country_code: null,
          phone_number: null,
          terms_accepted: true,
          terms_version: termsVersion,
          privacy_version: privacyVersion,
        },
      },
    });
  });

  it('shows a safe message if signup reports an existing account', async () => {
    const user = userEvent.setup();
    const duplicateError = Object.assign(new Error('internal response'), { code: 'user_already_exists' });
    supabase.auth.signUp.mockResolvedValue({
      data: { session: null, user: null },
      error: duplicateError,
    });
    renderSignupPage();
    await screen.findByRole('heading', { name: 'Create your account' });
    await fillValidSignup(user);
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('This email may already be registered.');
    expect(screen.queryByText('internal response')).not.toBeInTheDocument();
  });

  it('shows a safe connection message if signup fails at the network layer', async () => {
    const user = userEvent.setup();
    supabase.auth.signUp.mockRejectedValue(new TypeError('fetch failed'));
    renderSignupPage();
    await screen.findByRole('heading', { name: 'Create your account' });
    await fillValidSignup(user);
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Connection problem. Check your internet connection and try again.');
    expect(screen.queryByText('fetch failed')).not.toBeInTheDocument();
  });

  it('stores the selected country and normalized phone number in signup metadata', async () => {
    const user = userEvent.setup();
    renderSignupPage();
    await screen.findByRole('heading', { name: 'Create your account' });
    await fillValidSignup(user);

    const country = screen.getByRole('combobox', { name: /Country/ });
    await user.click(country);
    await user.paste('Morocco (MA)');
    await user.type(screen.getByRole('textbox', { name: /Phone number/ }), '612345678');
    expect(screen.queryByLabelText(/Phone calling code/)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Check your email for a confirmation link.');
    expect(supabase.auth.signUp).toHaveBeenCalledWith(expect.objectContaining({
      options: expect.objectContaining({
        data: expect.objectContaining({
          country_code: 'MA',
          phone_number: '+212612345678',
        }),
      }),
    }));
  });

  it('shows a safe connection message if sign-in fails at the network layer', async () => {
    const user = userEvent.setup();
    supabase.auth.signInWithPassword.mockRejectedValue(new TypeError('fetch failed'));
    renderLoginPage();
    await screen.findByRole('heading', { name: 'Welcome back' });

    await user.type(screen.getByRole('textbox', { name: 'Email address' }), 'person@kulfoo.test');
    await user.type(screen.getByLabelText('Password', { selector: 'input' }), 'secure-password');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Connection problem. Check your internet connection and try again.');
    expect(screen.queryByText('fetch failed')).not.toBeInTheDocument();
  });
});
