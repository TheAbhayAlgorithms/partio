import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  addItem,
  addParticipantToSplit,
  addPerson,
  db,
  ensureMePerson,
  getOrCreateActiveSplit,
  listCompletedSplits,
} from '@/core/db';
import { ResultPage } from './components/ResultPage';

describe('ResultPage and Split Completed flow', () => {
  beforeEach(async () => {
    await db.people.clear();
    await db.splits.clear();
    await db.items.clear();
    await db.snapshots.clear();
    const me = await ensureMePerson();
    const rahul = await addPerson({ name: 'Rahul' });
    const split = await getOrCreateActiveSplit();
    await addParticipantToSplit(split.id, rahul.id);
    await addItem({
      splitId: split.id,
      name: 'Groceries',
      amount: 213900,
      type: 'common',
      sharedWithIds: [me.id, rahul.id],
    });
  });

  it('displays who pays whom and completes the split into history', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ResultPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getAllByText('₹2,139.00').length).toBeGreaterThan(0);
      expect(screen.getAllByText('₹1,069.50').length).toBeGreaterThan(0);
    });

    await user.click(screen.getByRole('button', { name: /split completed/i }));
    await user.type(screen.getByLabelText(/notes/i), 'Paid via UPI');
    await user.click(screen.getByRole('button', { name: /confirm & archive/i }));

    await waitFor(async () => {
      const completed = await listCompletedSplits();
      expect(completed).toHaveLength(1);
      expect(completed[0].notes).toBe('Paid via UPI');
      expect(completed[0].frozenResult?.effectiveTotal).toBe(213900);
    });
  });
});
