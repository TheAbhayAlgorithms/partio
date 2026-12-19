import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  addItem,
  addPerson,
  completeActiveSplit,
  db,
  ensureMePerson,
  getOrCreateActiveSplit,
  updateSplit,
} from '@/core/db';
import { HistoryPage } from './components/HistoryPage';

describe('HistoryPage', () => {
  beforeEach(async () => {
    await db.people.clear();
    await db.splits.clear();
    await db.items.clear();
    await db.trash.clear();

    const me = await ensureMePerson();
    const priya = await addPerson({ name: 'Priya' });

    const s1 = await getOrCreateActiveSplit();
    await updateSplit(s1.id, { title: 'Goa Trip' });
    await addItem({
      splitId: s1.id,
      name: 'Hotel',
      amount: 400000,
      type: 'common',
      sharedWithIds: [me.id, priya.id],
    });
    await completeActiveSplit(
      s1.id,
      {
        totalItemsAmount: 400000,
        effectiveTotal: 400000,
        perPerson: [],
        transfers: [],
        calculatedAt: Date.now(),
      },
      'Fun trip',
    );
  });

  it('lists completed splits and filters by search query', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <HistoryPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Goa Trip')).toBeInTheDocument();
      expect(screen.getByText('₹4,000.00')).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/search/i), 'Nonexistent');
    expect(screen.getByText('No matching splits')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /clear filters/i }));
    expect(screen.getByText('Goa Trip')).toBeInTheDocument();
  });
});
