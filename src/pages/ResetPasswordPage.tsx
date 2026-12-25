import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { isValidPassword } from '@/auth/accountDetails';
import { useAuth } from '@/auth/useAuth';
import { AuthPageLayout } from '@/components/auth/AuthPageLayout';
import { PasswordRequirements } from '@/components/auth/PasswordRequirements';
import { Button } from '@/components/ui/Button';

export function ResetPasswordPage() {
  const { loading, passwordRecovery, updatePassword, signOut } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmationVisible, setConfirmationVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (!isValidPassword(password)) {
      setError('Meet all of the password requirements.');
      return;
    }
    if (confirmPassword !== password) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await updatePassword(password);
      if (result.error) {
        setError(result.error);
        return;
      }

      const signOutResult = await signOut();
      if (signOutResult.error) {
        navigate('/', { replace: true });
      } else {
        navigate('/login?password-reset=success', { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const recoveryChecked = !loading;

  return (
    <AuthPageLayout
      title="Choose a new password"
      description="Use a strong password you have not used elsewhere."
      footer={<Link to="/login" className="font-semibold text-sage-800 hover:text-charcoal-900">Return to sign in</Link>}
    >
      {!recoveryChecked ? (
        <p role="status" className="text-sm text-charcoal-500">Checking your recovery link...</p>
      ) : !passwordRecovery ? (
        <div className="space-y-4">
          <p role="alert" className="text-sm leading-6 text-[#a14f45]">This password reset link is invalid or has expired. Request a new link to continue.</p>
          <Link to="/forgot-password" className="inline-flex text-sm font-semibold text-sage-800 hover:text-charcoal-900">Request another reset link</Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-charcoal-800">New password</span>
            <span className="relative block">
              <input
                type={passwordVisible ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="field pr-12"
                aria-describedby="reset-password-requirements"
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
          <div id="reset-password-requirements" className="rounded-xl bg-neutral-50 p-3">
            <PasswordRequirements password={password} />
          </div>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-charcoal-800">Confirm new password</span>
            <span className="relative block">
              <input
                type={confirmationVisible ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="field pr-12"
                aria-invalid={Boolean(error?.includes('match'))}
              />
              <button
                type="button"
                aria-label={confirmationVisible ? 'Hide confirmation password' : 'Show confirmation password'}
                onClick={() => setConfirmationVisible((visible) => !visible)}
                className="absolute inset-y-0 right-3 inline-flex items-center text-charcoal-400 hover:text-charcoal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-600"
              >
                {confirmationVisible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </span>
          </label>
          {error && <p role="alert" className="text-sm text-[#a14f45]">{error}</p>}
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Updating...' : 'Update password'}
          </Button>
        </form>
      )}
    </AuthPageLayout>
  );
}
