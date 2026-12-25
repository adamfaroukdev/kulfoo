import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '@/App';
import { authMockState, createMockSession, databaseMockState } from '@/test/mocks/supabase';

function authenticateCompletedUser() {
  const session = createMockSession();
  authMockState.session = session;
  databaseMockState.rows.profiles = {
    id: session.user.id,
    display_name: null,
    first_name: null,
    last_name: null,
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
}

describe('dashboard navigation and inventory', () => {
  it('navigates between the dashboard and existing application routes', async () => {
    const user = userEvent.setup();
    authenticateCompletedUser();
    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Good morning!' })).toBeInTheDocument();

    const navigation = within(screen.getByRole('navigation', { name: 'Primary navigation' }));
    await user.click(navigation.getByRole('link', { name: 'Nutrition' }));
    expect(screen.getByRole('heading', { name: 'A calmer way to track your nutrition' })).toBeInTheDocument();

    await user.click(navigation.getByRole('link', { name: 'Dashboard' }));
    expect(screen.getByRole('heading', { name: 'Good morning!' })).toBeInTheDocument();
  });

  it('shows existing inventory items and the accurate inventory count', async () => {
    authenticateCompletedUser();
    render(<App />);

    expect(await screen.findByRole('heading', { name: '6 ingredients ready' })).toBeInTheDocument();
    expect(screen.getByText('Potatoes', { exact: true })).toBeInTheDocument();
    expect(screen.getByText('Onions', { exact: true })).toBeInTheDocument();
  });

  it('greets the user by their saved first name', async () => {
    authenticateCompletedUser();
    databaseMockState.rows.profiles = {
      ...databaseMockState.rows.profiles,
      first_name: 'Adam',
      last_name: 'Farouk',
      display_name: 'Adam Farouk',
    };
    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Good morning, Adam!' })).toBeInTheDocument();
  });

  it('reloads the saved first name after the application remounts', async () => {
    authenticateCompletedUser();
    databaseMockState.rows.profiles = {
      ...databaseMockState.rows.profiles,
      first_name: 'Adam',
      last_name: 'Farouk',
      display_name: 'Adam Farouk',
    };
    const app = render(<App />);
    expect(await screen.findByRole('heading', { name: 'Good morning, Adam!' })).toBeInTheDocument();

    app.unmount();
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'Good morning, Adam!' })).toBeInTheDocument();
  });

  it('shows a newly added ingredient at the top of the preview and updates the count', async () => {
    const user = userEvent.setup();
    authenticateCompletedUser();
    render(<App />);

    await user.click(await screen.findByRole('button', { name: 'Add' }));
    const dialog = screen.getByRole('dialog', { name: 'Add an ingredient' });
    await user.type(within(dialog).getByRole('textbox', { name: 'Ingredient name' }), 'Tahini');
    await user.click(within(dialog).getByRole('button', { name: 'Add ingredient' }));

    expect(screen.getByRole('heading', { name: '7 ingredients ready' })).toBeInTheDocument();
    expect(screen.getByText('Tahini', { exact: true })).toBeInTheDocument();
  });

  it('validates an empty ingredient name', async () => {
    const user = userEvent.setup();
    authenticateCompletedUser();
    render(<App />);

    await user.click(await screen.findByRole('button', { name: 'Add' }));
    const dialog = screen.getByRole('dialog', { name: 'Add an ingredient' });
    await user.click(within(dialog).getByRole('button', { name: 'Add ingredient' }));

    expect(within(dialog).getByRole('alert')).toHaveTextContent('Add a name before saving.');
  });

  it('opens and closes the Add Ingredient modal', async () => {
    const user = userEvent.setup();
    authenticateCompletedUser();
    render(<App />);

    await user.click(await screen.findByRole('button', { name: 'Add' }));
    expect(screen.getByRole('dialog', { name: 'Add an ingredient' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Close dialog' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
