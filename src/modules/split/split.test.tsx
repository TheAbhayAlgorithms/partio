import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { db, ensureMePerson, getOrCreateActiveSplit } from '@/core/db';
import { SplitPage } from './components/SplitPage';

describe('SplitPage', () => {
  beforeEach(async () => {
    await db.people.clear();
    await db.splits.clear();
    await db.items.clear();
    await db.drafts.clear();
    await ensureMePerson();
    await getOrCreateActiveSplit();
  });

  it('adds a common item and updates live total', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <SplitPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Current Split')).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/shared item name/i), 'Groceries');
    await user.type(screen.getByLabelText(/^amount$/i), '500');
    await user.click(screen.getByRole('button', { name: /^add$/i }));

    await waitFor(() => {
      expect(screen.getByText('Groceries')).toBeInTheDocument();
      expect(screen.getAllByText('₹500.00').length).toBeGreaterThan(0);
    });
  });

  it('switches to My items tab and adds a personal item', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <SplitPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('tab', { name: /my items/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('tab', { name: /my items/i }));
    await user.type(screen.getByLabelText(/item name/i), 'Coffee');
    await user.type(screen.getByLabelText(/^amount$/i), '150');
    await user.click(screen.getByRole('button', { name: /^add$/i }));

    await waitFor(() => {
      expect(screen.getByText('Coffee')).toBeInTheDocument();
    });
  });
});
