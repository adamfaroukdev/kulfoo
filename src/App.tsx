import { useState } from 'react';
import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/auth/AuthProvider';
import { AppShell } from '@/components/layout/AppShell';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { OnboardingProvider } from '@/onboarding/OnboardingProvider';
import { QuickActionModal } from '@/components/dashboard/QuickActionModal';
import { initialInventory } from '@/data/mockData';
import { AuthCallbackPage } from '@/pages/AuthCallbackPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage';
import { LoginPage } from '@/pages/LoginPage';
import { LegalPlaceholderPage } from '@/pages/LegalPlaceholderPage';
import { OnboardingPage } from '@/pages/OnboardingPage';
import { PlaceholderPage } from '@/pages/PlaceholderPage';
import { ResetPasswordPage } from '@/pages/ResetPasswordPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { SignupPage } from '@/pages/SignupPage';
import type { InventoryItem, QuickActionKind } from '@/types';

function App() {
  const [quickAction, setQuickAction] = useState<QuickActionKind | null>(null);
  const [inventory, setInventory] = useState<InventoryItem[]>(initialInventory);

  return (
    <BrowserRouter>
      <AuthProvider>
        <OnboardingProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/auth/callback" element={<AuthCallbackPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/auth/reset-password" element={<ResetPasswordPage />} />
            <Route path="/terms-of-service" element={<LegalPlaceholderPage />} />
            <Route path="/privacy-policy" element={<LegalPlaceholderPage />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/onboarding" element={<OnboardingPage />} />
              <Route element={<AppShell><Outlet /></AppShell>}>
                <Route path="/" element={<DashboardPage inventory={inventory} onOpenQuickAction={setQuickAction} />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="*" element={<PlaceholderPage />} />
              </Route>
            </Route>
          </Routes>
          <QuickActionModal kind={quickAction} onClose={() => setQuickAction(null)} onAddIngredient={(item) => setInventory((current) => [...current, item])} />
        </OnboardingProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
