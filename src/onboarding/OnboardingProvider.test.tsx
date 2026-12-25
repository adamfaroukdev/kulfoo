import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { AuthProvider } from '@/auth/AuthProvider';
import { OnboardingProvider } from '@/onboarding/OnboardingProvider';
import { useOnboarding } from '@/onboarding/useOnboarding';
import { authMockState, createMockSession, databaseMockState } from '@/test/mocks/supabase';

function ConcurrentSaveHarness() {
  const { data, loading, saveProgress } = useOnboarding();

  return (
    <div>
      <p>{loading ? 'loading' : 'ready'}</p>
      <p>{data.displayName}:{data.goals.join(',')}</p>
      <button
        type="button"
        onClick={() => {
          void Promise.all([
            saveProgress({ goals: ['recipes'] }, 'food_preferences'),
            saveProgress({ displayName: 'Amine' }, 'cooking_habits'),
          ]);
        }}
      >
        Save overlapping updates
      </button>
    </div>
  );
}

describe('OnboardingProvider', () => {
  it('serializes overlapping saves and retains each latest update', async () => {
    const user = userEvent.setup();
    authMockState.session = createMockSession();
    databaseMockState.rows.profiles = {
      id: 'mock-user-id',
      display_name: null,
      first_name: null,
      last_name: null,
      country_code: null,
      phone_number: null,
    };
    render(
      <AuthProvider>
        <OnboardingProvider>
          <ConcurrentSaveHarness />
        </OnboardingProvider>
      </AuthProvider>,
    );

    expect(await screen.findByText('ready')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Save overlapping updates' }));

    expect(await screen.findByText('Amine:recipes')).toBeInTheDocument();
    expect(databaseMockState.rows.profiles).toMatchObject({ display_name: 'Amine' });
    expect(databaseMockState.rows.user_preferences).toMatchObject({
      goals: ['recipes'],
      onboarding_step: 'cooking_habits',
    });
  });
});
