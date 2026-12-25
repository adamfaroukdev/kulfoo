import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { isValidEmail } from '@/auth/accountDetails';
import { useAuth } from '@/auth/useAuth';
import { AuthPageLayout } from '@/components/auth/AuthPageLayout';
import { Button } from '@/components/ui/Button';

export function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const trimmedEmail = email.trim();
    if (!isValidEmail(trimmedEmail)) {
      setError(trimmedEmail ? 'Enter a valid email address.' : 'Enter your email address.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await requestPasswordReset(trimmedEmail);
      if (result.error) setError(result.error);
      else setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthPageLayout
      title="Reset your password"
      description="Enter the email address associated with your KULFOO account."
      footer={<Link to="/login" className="font-semibold text-sage-800 hover:text-charcoal-900">Return to sign in</Link>}
    >
      {submitted ? (
        <p role="status" className="rounded-2xl bg-sage-50 p-5 text-sm leading-6 text-charcoal-700">
          If an account exists for that email, a password reset link will be sent shortly.
        </p>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-charcoal-800">Email address</span>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="field"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'forgot-password-error' : undefined}
            />
          </label>
          {error && <p id="forgot-password-error" role="alert" className="text-sm text-[#a14f45]">{error}</p>}
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Sending...' : 'Send reset link'}
          </Button>
        </form>
      )}
    </AuthPageLayout>
  );
}
