import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { AuthPageLayout } from '@/components/auth/AuthPageLayout';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/auth/useAuth';

export function AuthCallbackPage() {
  const { user, loading } = useAuth();
  const [searchParams] = useSearchParams();
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type');
  const [verification, setVerification] = useState<'idle' | 'pending' | 'complete' | 'failed'>('idle');
  const attemptedVerification = useRef(false);

  useEffect(() => {
    if (!tokenHash || attemptedVerification.current) return;
    attemptedVerification.current = true;

    if (type !== 'signup') {
      setVerification('failed');
      return;
    }

    let active = true;
    setVerification('pending');
    void supabase.auth.verifyOtp({ token_hash: tokenHash, type: 'signup' })
      .then(({ error }) => {
        if (active) setVerification(error ? 'failed' : 'complete');
      })
      .catch(() => {
        if (active) setVerification('failed');
      });

    return () => {
      active = false;
    };
  }, [tokenHash, type]);

  if (user) return <Navigate to="/" replace />;

  const checking = loading || verification === 'pending';
  const confirmed = verification === 'complete';
  const failed = verification === 'failed' || (!loading && verification === 'idle' && !tokenHash);

  return (
    <AuthPageLayout
      title={checking ? 'Checking your email' : confirmed ? 'Email confirmed' : 'Confirmation link unavailable'}
      description={checking
        ? 'Please wait while we verify your email address.'
        : confirmed
          ? 'Your email address has been confirmed.'
          : 'This confirmation link may have expired or already been used.'}
      footer={<Link to="/login" className="font-semibold text-sage-800 hover:text-charcoal-900">Return to sign in</Link>}
    >
      {checking ? (
        <p role="status" aria-live="polite" className="text-sm text-charcoal-500">Verifying your confirmation…</p>
      ) : failed ? (
        <p role="alert" className="text-sm text-[#a14f45]">Request a new confirmation email or return to sign in.</p>
      ) : (
        <p role="status" className="text-sm leading-6 text-charcoal-600">You can now sign in with your email and password.</p>
      )}
    </AuthPageLayout>
  );
}
