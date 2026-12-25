import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '@/App';
import { authMockState, createMockSession, databaseMockState } from '@/test/mocks/supabase';

function renderAsNewUser() {
  authMockState.session = createMockSession();
  return render(<App />);
}

describe('onboarding flow', () => {
  it('persists step progress and resumes at the saved step', async () => {
    const user = userEvent.setup();
    const app = renderAsNewUser();
    expect(await screen.findByRole('heading', { name: 'Make KULFOO yours' })).toBeInTheDocument();

    await user.click(screen.getByRole('checkbox', { name: 'Plan meals' }));
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(await screen.findByRole('heading', { name: 'Your preferences' })).toBeInTheDocument();

    await waitFor(() => {
      expect(databaseMockState.rows.user_preferences).toMatchObject({
        goals: ['meal_planning'],
        onboarding_step: 'food_preferences',
        onboarding_status: 'in_progress',
      });
    });

    app.unmount();
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'Your preferences' })).toBeInTheDocument();
  });

  it('skips nutrition questions for a recipes-only user and completes onboarding', async () => {
    const user = userEvent.setup();
    databaseMockState.rows.nutrition_profiles = {
      user_id: 'mock-user-id',
      nutrition_goal: 'balanced_eating',
      age: 29,
      height_cm: 170,
      current_weight_kg: 68,
      activity_level: 'moderate',
    };
    renderAsNewUser();
    expect(await screen.findByRole('heading', { name: 'Make KULFOO yours' })).toBeInTheDocument();

    await user.click(screen.getByRole('checkbox', { name: 'Discover recipes and make better dishes' }));
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.click(await screen.findByRole('button', { name: 'Skip for now' }));

    expect(await screen.findByRole('heading', { name: 'Time for cooking' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Skip for now' }));
    expect(await screen.findByRole('heading', { name: 'Your KULFOO is ready' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Your nutrition profile' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Go to my dashboard' }));
    expect(databaseMockState.rows.user_preferences).toMatchObject({ onboarding_status: 'completed' });
    expect(window.location.pathname).toBe('/');
    expect(await screen.findByRole('heading', { name: 'Good morning!' })).toBeInTheDocument();
    expect(databaseMockState.rows.user_preferences).toMatchObject({
      onboarding_status: 'completed',
      onboarding_step: 'complete',
    });
    expect(databaseMockState.rows.nutrition_profiles).toMatchObject({
      nutrition_goal: 'balanced_eating',
      age: 29,
      height_cm: 170,
      current_weight_kg: 68,
      activity_level: 'moderate',
    });
  });

  it('stays on the current step and reports an error when saving fails', async () => {
    const user = userEvent.setup();
    renderAsNewUser();
    expect(await screen.findByRole('heading', { name: 'Make KULFOO yours' })).toBeInTheDocument();

    databaseMockState.errors.user_preferences = new Error('database details should stay private');
    await user.click(screen.getByRole('checkbox', { name: 'Discover recipes and make better dishes' }));
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to save your progress. Please try again.');
    expect(screen.getByRole('heading', { name: 'Make KULFOO yours' })).toBeInTheDocument();
    expect(screen.queryByText('database details should stay private')).not.toBeInTheDocument();
  });

  it('saves a selected cooking time and proceeds to completion with a valid in-progress step', async () => {
    const user = userEvent.setup();
    renderAsNewUser();
    expect(await screen.findByRole('heading', { name: 'Make KULFOO yours' })).toBeInTheDocument();

    await user.click(screen.getByRole('checkbox', { name: 'Discover recipes and make better dishes' }));
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.click(await screen.findByRole('button', { name: 'Skip for now' }));
    expect(await screen.findByRole('heading', { name: 'Time for cooking' })).toBeInTheDocument();
    expect(screen.getByText('Step 3 of 5')).toBeInTheDocument();
    expect(screen.getByText('60%')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/Usual cooking time/), '30');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    expect(await screen.findByRole('heading', { name: 'Your KULFOO is ready' })).toBeInTheDocument();
    expect(databaseMockState.rows.user_preferences).toMatchObject({
      cooking_time_minutes: 30,
      onboarding_step: 'completion',
      onboarding_status: 'in_progress',
    });
  });

  it('saves a skipped cooking time as null and proceeds to completion', async () => {
    const user = userEvent.setup();
    renderAsNewUser();
    expect(await screen.findByRole('heading', { name: 'Make KULFOO yours' })).toBeInTheDocument();

    await user.click(screen.getByRole('checkbox', { name: 'Discover recipes and make better dishes' }));
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.click(await screen.findByRole('button', { name: 'Skip for now' }));
    expect(await screen.findByRole('heading', { name: 'Time for cooking' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Skip for now' }));

    expect(await screen.findByRole('heading', { name: 'Your KULFOO is ready' })).toBeInTheDocument();
    expect(databaseMockState.rows.user_preferences).toMatchObject({
      cooking_time_minutes: null,
      onboarding_step: 'completion',
      onboarding_status: 'in_progress',
    });
  });

  it('saves the decide-later cooking option as null when continuing', async () => {
    const user = userEvent.setup();
    renderAsNewUser();
    expect(await screen.findByRole('heading', { name: 'Make KULFOO yours' })).toBeInTheDocument();

    await user.click(screen.getByRole('checkbox', { name: 'Discover recipes and make better dishes' }));
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.click(await screen.findByRole('button', { name: 'Skip for now' }));
    expect(await screen.findByRole('heading', { name: 'Time for cooking' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Continue' }));

    expect(await screen.findByRole('heading', { name: 'Your KULFOO is ready' })).toBeInTheDocument();
    expect(databaseMockState.rows.user_preferences).toMatchObject({
      cooking_time_minutes: null,
      onboarding_step: 'completion',
      onboarding_status: 'in_progress',
    });
  });

  it('asks nutrition questions only for nutrition-related goals and allows skipping them', async () => {
    const user = userEvent.setup();
    renderAsNewUser();
    expect(await screen.findByRole('heading', { name: 'Make KULFOO yours' })).toBeInTheDocument();

    await user.click(screen.getByRole('checkbox', { name: 'Track my nutrition and calories' }));
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.click(await screen.findByRole('button', { name: 'Skip for now' }));
    await user.click(await screen.findByRole('button', { name: 'Skip for now' }));

    expect(await screen.findByRole('heading', { name: 'Your nutrition profile' })).toBeInTheDocument();
    expect(screen.getByLabelText('Age')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Skip for now' }));
    expect(await screen.findByRole('heading', { name: 'Your KULFOO is ready' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Go to my dashboard' }));
    expect(await screen.findByRole('heading', { name: 'Good morning!' })).toBeInTheDocument();
    expect(databaseMockState.rows.nutrition_profiles).toBeNull();
  });

  it('clears existing nutrition details when the user empties every field before skipping', async () => {
    const user = userEvent.setup();
    databaseMockState.rows.nutrition_profiles = {
      user_id: 'mock-user-id',
      nutrition_goal: 'balanced_eating',
      age: 29,
      height_cm: 170,
      current_weight_kg: 68,
      activity_level: 'moderate',
    };
    renderAsNewUser();
    expect(await screen.findByRole('heading', { name: 'Make KULFOO yours' })).toBeInTheDocument();

    await user.click(screen.getByRole('checkbox', { name: 'Track my nutrition and calories' }));
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.click(await screen.findByRole('button', { name: 'Skip for now' }));
    await user.click(await screen.findByRole('button', { name: 'Skip for now' }));
    expect(await screen.findByRole('heading', { name: 'Your nutrition profile' })).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/Nutrition goal/), '');
    await user.clear(screen.getByLabelText('Age'));
    await user.clear(screen.getByLabelText('Height (cm)'));
    await user.clear(screen.getByLabelText('Current weight (kg)'));
    await user.selectOptions(screen.getByLabelText(/Activity level/), '');
    await user.click(screen.getByRole('button', { name: 'Skip for now' }));

    expect(await screen.findByRole('heading', { name: 'Your KULFOO is ready' })).toBeInTheDocument();
    expect(databaseMockState.rows.nutrition_profiles).toBeNull();
  });

  it('saves optional nutrition details without generating targets', async () => {
    const user = userEvent.setup();
    renderAsNewUser();
    expect(await screen.findByRole('heading', { name: 'Make KULFOO yours' })).toBeInTheDocument();

    await user.click(screen.getByRole('checkbox', { name: 'Track my nutrition and calories' }));
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.click(await screen.findByRole('button', { name: 'Skip for now' }));
    await user.click(await screen.findByRole('button', { name: 'Skip for now' }));
    expect(await screen.findByRole('heading', { name: 'Your nutrition profile' })).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/Nutrition goal/), 'balanced_eating');
    await user.type(screen.getByLabelText('Age'), '29');
    await user.type(screen.getByLabelText('Height (cm)'), '170');
    await user.type(screen.getByLabelText('Current weight (kg)'), '68');
    await user.selectOptions(screen.getByLabelText(/Activity level/), 'moderate');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    expect(await screen.findByRole('heading', { name: 'Your KULFOO is ready' })).toBeInTheDocument();
    expect(databaseMockState.rows.nutrition_profiles).toMatchObject({
      nutrition_goal: 'balanced_eating',
      age: 29,
      height_cm: 170,
      current_weight_kg: 68,
      activity_level: 'moderate',
    });
    expect(databaseMockState.rows.nutrition_profiles).not.toHaveProperty('calorie_target');
  });
});
