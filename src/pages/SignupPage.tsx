import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthPageLayout } from '@/components/auth/AuthPageLayout';
import { Button } from '@/components/ui/Button';
import { getReturnTo } from '@/auth/returnTo';
import { useAuth } from '@/auth/useAuth';

export function SignupPage() {
  const { initializationError, signUp } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const returnTo = getReturnTo(location.state);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmationRequired, setConfirmationRequired] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setConfirmationRequired(false);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Enter your email and password.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Your password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    const result = await signUp(trimmedEmail, password);
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
    } else if (result.emailConfirmationRequired) {
      setConfirmationRequired(true);
    } else {
      navigate(returnTo, { replace: true });
    }
  };

  return (
    <AuthPageLayout
      title="Create your account"
      description="Start building a calmer food routine with KULFOO."
      footer={<>Already have an account? <Link to="/login" state={location.state} className="font-semibold text-sage-800 hover:text-charcoal-900">Sign in</Link></>}
    >
      {confirmationRequired ? (
        <div role="status" className="rounded-2xl bg-sage-50 p-5 text-sm leading-6 text-charcoal-700">
          Check your email for a confirmation link. You can sign in after confirming your address.
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {initializationError && <p role="alert" className="text-sm text-[#a14f45]">{initializationError}</p>}
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-charcoal-800">Email address</span>
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="field"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'signup-error' : undefined}
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-charcoal-800">Password</span>
            <input
              id="signup-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="field"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'signup-error' : undefined}
            />
          </label>
          {error && <p id="signup-error" role="alert" className="text-sm font-medium text-[#a14f45]">{error}</p>}
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Create account'}
          </Button>
        </form>
      )}
    </AuthPageLayout>
  );
}
