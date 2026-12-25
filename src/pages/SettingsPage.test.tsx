import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '@/App';
import { authMockState, createMockSession, databaseMockState } from '@/test/mocks/supabase';

describe('Settings page', () => {
  function renderSettings(nutritionProfile: Record<string, unknown> | null = null) {
    const session = createMockSession();
    authMockState.session = session;
    databaseMockState.rows.profiles = {
      id: session.user.id,
      display_name: 'Adam Farouk',
      first_name: 'Adam',
      last_name: 'Farouk',
      country_code: null,
      phone_number: null,
    };
    databaseMockState.rows.user_preferences = {
      user_id: session.user.id,
      goals: ['recipes'],
      cuisines: [],
      disliked_ingredients: [],
      dietary_preferences: [],
      cooking_time_minutes: null,
      onboarding_status: 'completed',
      onboarding_step: 'complete',
    };
    databaseMockState.rows.nutrition_profiles = nutritionProfile;
    window.history.replaceState({}, '', '/settings');
    return render(<App />);
  }

  it('allows a completed user to edit and persist profile details', async () => {
    const user = userEvent.setup();
    renderSettings();

    const firstName = await screen.findByDisplayValue('Adam');
    await user.clear(firstName);
    await user.type(firstName, 'Amine');
    const lastName = await screen.findByDisplayValue('Farouk');
    await user.clear(lastName);
    await user.type(lastName, 'Farouk');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Your settings have been saved.');
    expect(databaseMockState.rows.profiles).toMatchObject({
      display_name: 'Amine Farouk',
      first_name: 'Amine',
      last_name: 'Farouk',
    });
  });

  it('persists country and a normalized international phone number', async () => {
    const user = userEvent.setup();
    renderSettings();
    await screen.findByRole('heading', { name: 'Settings' });
    const country = screen.getByRole('combobox', { name: /Country/ });
    await user.click(country);
    await user.paste('Morocco (MA)');
    await user.selectOptions(screen.getByRole('combobox', { name: /Phone calling code/ }), 'MA');
    await user.type(screen.getByRole('textbox', { name: /Phone number/ }), '612345678');
    expect(screen.getByRole('combobox', { name: /Country/ })).toHaveValue('Morocco (MA)');
    expect(screen.getByRole('textbox', { name: /Phone number/ })).toHaveValue('612345678');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Your settings have been saved.');
    expect(databaseMockState.rows.profiles).toMatchObject({
      country_code: 'MA',
      phone_number: '+212612345678',
    });
  });

  it('deletes the nutrition profile when all nutrition fields are cleared', async () => {
    const user = userEvent.setup();
    renderSettings({
      user_id: 'mock-user-id',
      nutrition_goal: 'balanced_eating',
      age: 29,
      height_cm: 170,
      current_weight_kg: 68,
      activity_level: 'moderate',
    });

    await screen.findByRole('heading', { name: 'Settings' });
    await user.selectOptions(screen.getByLabelText('Nutrition goal'), '');
    await user.clear(screen.getByLabelText('Age'));
    await user.clear(screen.getByLabelText('Height (cm)'));
    await user.clear(screen.getByLabelText('Current weight (kg)'));
    await user.selectOptions(screen.getByLabelText('Activity level'), '');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Your settings have been saved.');
    expect(databaseMockState.rows.nutrition_profiles).toBeNull();
  });

  it('saves a partially completed nutrition profile with the remaining values empty', async () => {
    const user = userEvent.setup();
    renderSettings();

    await screen.findByRole('heading', { name: 'Settings' });
    await user.click(screen.getByRole('checkbox', { name: 'Track my nutrition and calories' }));
    await user.type(screen.getByLabelText('Age'), '34');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Your settings have been saved.');
    expect(databaseMockState.rows.nutrition_profiles).toMatchObject({
      nutrition_goal: null,
      age: 34,
      height_cm: null,
      current_weight_kg: null,
      activity_level: null,
    });
  });
});
