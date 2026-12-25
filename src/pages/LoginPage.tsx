import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthPageLayout } from '@/components/auth/AuthPageLayout';
import { Button } from '@/components/ui/Button';
import { getReturnTo } from '@/auth/returnTo';
import { useAuth } from '@/auth/useAuth';

export function LoginPage() {
  const { user, loading, initializationError, signIn } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const returnTo = getReturnTo(location.state);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) navigate(returnTo, { replace: true });
  }, [loading, user, navigate, returnTo]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Enter your email and password.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Enter a valid email address.');
      return;
    }

    setSubmitting(true);
    const result = await signIn(trimmedEmail, password);
    setSubmitting(false);
    if (result.error) setError(result.error);
  };

  return (
    <AuthPageLayout
      title="Welcome back"
      description="Sign in to continue to your KULFOO dashboard."
      footer={<>New to KULFOO? <Link to="/signup" state={location.state} className="font-semibold text-sage-800 hover:text-charcoal-900">Create an account</Link></>}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {initializationError && <p role="alert" className="text-sm text-[#a14f45]">{initializationError}</p>}
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-charcoal-800">Email address</span>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="field"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'login-error' : undefined}
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-charcoal-800">Password</span>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="field"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'login-error' : undefined}
          />
        </label>
        {error && <p id="login-error" role="alert" className="text-sm font-medium text-[#a14f45]">{error}</p>}
        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </AuthPageLayout>
  );
}
