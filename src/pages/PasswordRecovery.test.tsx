import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthProvider } from '@/auth/AuthProvider';
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage';
import { LoginPage } from '@/pages/LoginPage';
import { ResetPasswordPage } from '@/pages/ResetPasswordPage';
import { authMockState, createMockSession, supabase } from '@/test/mocks/supabase';

function renderForgotPasswordPage() {
  return render(
    <MemoryRouter initialEntries={['/forgot-password']}>
      <AuthProvider>
        <Routes>
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/login" element={<p>Sign-in page</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

function renderResetPasswordPage() {
  return render(
    <MemoryRouter initialEntries={['/auth/reset-password']}>
      <AuthProvider>
        <Routes>
          <Route path="/auth/reset-password" element={<ResetPasswordPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<p>Authenticated destination</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

async function activateRecoverySession() {
  await waitFor(() => expect(authMockState.listener).toBeTruthy());
  act(() => authMockState.listener?.('PASSWORD_RECOVERY', createMockSession()));
}

describe('password recovery', () => {
  it('validates the reset email before sending a request', async () => {
    const user = userEvent.setup();
    renderForgotPasswordPage();
    await screen.findByRole('heading', { name: 'Reset your password' });

    await user.type(screen.getByRole('textbox', { name: 'Email address' }), 'not-an-email');
    await user.click(screen.getByRole('button', { name: 'Send reset link' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid email address.');
    expect(supabase.auth.resetPasswordForEmail).not.toHaveBeenCalled();
  });

  it('requests a recovery email and does not reveal whether the account exists', async () => {
    const user = userEvent.setup();
    renderForgotPasswordPage();
    await screen.findByRole('heading', { name: 'Reset your password' });

    await user.type(screen.getByRole('textbox', { name: 'Email address' }), 'person@kulfoo.test');
    await user.click(screen.getByRole('button', { name: 'Send reset link' }));

    expect(await screen.findByRole('status')).toHaveTextContent('If an account exists for that email');
    expect(supabase.auth.resetPasswordForEmail).toHaveBeenCalledWith('person@kulfoo.test', {
      redirectTo: 'http://localhost:3000/auth/reset-password',
    });
  });

  it('rejects a reset page without an active recovery event', async () => {
    renderResetPasswordPage();
    expect(await screen.findByRole('alert')).toHaveTextContent('This password reset link is invalid or has expired.');
    expect(screen.getByRole('link', { name: 'Request another reset link' })).toHaveAttribute('href', '/forgot-password');
  });

  it('rejects mismatched reset passwords without updating the account', async () => {
    const user = userEvent.setup();
    renderResetPasswordPage();
    await activateRecoverySession();

    await user.type(screen.getByLabelText('New password', { selector: 'input' }), 'Securepass1');
    await user.type(screen.getByLabelText('Confirm new password', { selector: 'input' }), 'Different1');
    await user.click(screen.getByRole('button', { name: 'Update password' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Passwords do not match.');
    expect(supabase.auth.updateUser).not.toHaveBeenCalled();
  });

  it('updates the password through the recovery session and returns to sign in', async () => {
    const user = userEvent.setup();
    renderResetPasswordPage();
    await activateRecoverySession();

    await user.type(screen.getByLabelText('New password', { selector: 'input' }), 'Securepass1');
    await user.type(screen.getByLabelText('Confirm new password', { selector: 'input' }), 'Securepass1');
    await user.click(screen.getByRole('button', { name: 'Update password' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Your password has been updated.');
    expect(supabase.auth.updateUser).toHaveBeenCalledWith({ password: 'Securepass1' });
    expect(supabase.auth.signOut).toHaveBeenCalledOnce();
  });
});
