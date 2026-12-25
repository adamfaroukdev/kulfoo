import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '@/App';

describe('dashboard navigation and inventory', () => {
  it('navigates between the dashboard and existing application routes', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Good morning!' })).toBeInTheDocument();

    const navigation = within(screen.getByRole('navigation', { name: 'Primary navigation' }));
    await user.click(navigation.getByRole('link', { name: 'Nutrition' }));
    expect(screen.getByRole('heading', { name: 'A calmer way to track your nutrition' })).toBeInTheDocument();

    await user.click(navigation.getByRole('link', { name: 'Dashboard' }));
    expect(screen.getByRole('heading', { name: 'Good morning!' })).toBeInTheDocument();
  });

  it('shows existing inventory items and the accurate inventory count', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: '6 ingredients ready' })).toBeInTheDocument();
    expect(screen.getByText('Potatoes', { exact: true })).toBeInTheDocument();
    expect(screen.getByText('Onions', { exact: true })).toBeInTheDocument();
  });

  it('shows a newly added ingredient at the top of the preview and updates the count', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Add' }));
    const dialog = screen.getByRole('dialog', { name: 'Add an ingredient' });
    await user.type(within(dialog).getByRole('textbox', { name: 'Ingredient name' }), 'Tahini');
    await user.click(within(dialog).getByRole('button', { name: 'Add ingredient' }));

    expect(screen.getByRole('heading', { name: '7 ingredients ready' })).toBeInTheDocument();
    expect(screen.getByText('Tahini', { exact: true })).toBeInTheDocument();
  });

  it('validates an empty ingredient name', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Add' }));
    const dialog = screen.getByRole('dialog', { name: 'Add an ingredient' });
    await user.click(within(dialog).getByRole('button', { name: 'Add ingredient' }));

    expect(within(dialog).getByRole('alert')).toHaveTextContent('Add a name before saving.');
  });

  it('opens and closes the Add Ingredient modal', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByRole('dialog', { name: 'Add an ingredient' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Close dialog' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
