import { useEffect, useState, type FormEvent } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { getReturnTo } from '@/auth/returnTo';
import { isValidEmail } from '@/auth/accountDetails';
import { useAuth } from '@/auth/useAuth';
import { AuthPageLayout } from '@/components/auth/AuthPageLayout';
import { Button } from '@/components/ui/Button';

export function LoginPage() {
  const { user, loading, initializationError, signIn } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = getReturnTo(location.state);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) navigate(returnTo, { replace: true });
  }, [loading, user, navigate, returnTo]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEmailError(null);
    setFormError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setEmailError('Enter your email address.');
      return;
    }
    if (!isValidEmail(trimmedEmail)) {
      setEmailError('Enter a valid email address.');
      return;
    }
    if (!password) {
      setFormError('Enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await signIn(trimmedEmail, password);
      if (result.error) setFormError(result.error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthPageLayout
      title="Welcome back"
      description="Sign in to continue to your KULFOO dashboard."
      footer={<>New to KULFOO? <Link to="/signup" state={location.state} className="font-semibold text-sage-800 hover:text-charcoal-900">Create an account</Link></>}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {initializationError && <p role="alert" className="text-sm text-[#a14f45]">{initializationError}</p>}
        {searchParams.get('password-reset') === 'success' && (
          <p role="status" className="rounded-xl bg-sage-50 p-3 text-sm text-sage-800">Your password has been updated. Sign in with your new password.</p>
        )}
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-charcoal-800">Email address</span>
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="field"
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? 'login-email-error' : undefined}
          />
          {emailError && <span id="login-email-error" role="alert" className="mt-1 block text-xs text-[#a14f45]">{emailError}</span>}
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-charcoal-800">Password</span>
          <span className="relative block">
            <input
              type={passwordVisible ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="field pr-12"
              aria-invalid={Boolean(formError)}
              aria-describedby={formError ? 'login-password-error' : undefined}
            />
            <button
              type="button"
              aria-label={passwordVisible ? 'Hide password' : 'Show password'}
              onClick={() => setPasswordVisible((visible) => !visible)}
              className="absolute inset-y-0 right-3 inline-flex items-center text-charcoal-400 hover:text-charcoal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-600"
            >
              {passwordVisible ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </span>
        </label>
        <div className="-mt-2 flex justify-end">
          <Link to="/forgot-password" className="text-sm font-semibold text-sage-800 hover:text-charcoal-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-600">
            Forgot password?
          </Link>
        </div>
        {formError && <p id="login-password-error" role="alert" className="text-sm font-medium text-[#a14f45]">{formError}</p>}
        <Button type="submit" className="w-full" disabled={submitting || loading}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </AuthPageLayout>
  );
}
