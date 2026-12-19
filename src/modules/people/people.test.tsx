import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '@/core/db';
import { PeoplePage } from './components/PeoplePage';

describe('PeoplePage', () => {
  beforeEach(async () => {
    await db.people.clear();
  });

  it('adds a friend and displays them in the list', async () => {
    const user = userEvent.setup();
    render(<PeoplePage />);

    await user.click(screen.getByRole('button', { name: /add first person/i }));
    const dialog = screen.getByRole('dialog');
    await user.type(within(dialog).getByLabelText(/name/i), 'Rahul');
    await user.click(within(dialog).getByRole('button', { name: /^add person$/i }));

    await waitFor(() => {
      expect(screen.getByText('Rahul')).toBeInTheDocument();
    });
  });
});
