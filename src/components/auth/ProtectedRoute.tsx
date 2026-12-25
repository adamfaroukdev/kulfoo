import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/auth/useAuth';
import { useOnboarding } from '@/onboarding/useOnboarding';
import { Button } from '@/components/ui/Button';

export function ProtectedRoute() {
  const { user, loading: authLoading } = useAuth();
  const { data, loading: onboardingLoading, error, refresh } = useOnboarding();
  const location = useLocation();

  if (authLoading || (user && onboardingLoading)) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f8f5] px-5">
        <p role="status" aria-live="polite" className="text-sm font-medium text-charcoal-500">
          {authLoading ? 'Checking your session…' : 'Loading your saved setup…'}
        </p>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (error) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#f7f8f5] px-5">
        <p role="alert" className="text-sm text-[#a14f45]">{error}</p>
        <Button variant="outline" onClick={refresh}>Try again</Button>
      </main>
    );
  }

  if (data.onboardingStatus !== 'completed' && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }

  if (data.onboardingStatus === 'completed' && location.pathname === '/onboarding') {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
