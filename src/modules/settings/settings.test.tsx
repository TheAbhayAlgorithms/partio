import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { db, getSettings } from '@/core/db';
import { SettingsPage } from './components/SettingsPage';

describe('SettingsPage', () => {
  beforeEach(async () => {
    await db.settings.clear();
    await getSettings();
  });

  it('renders settings sections and changes currency', async () => {
    const user = userEvent.setup();
    render(<SettingsPage />);

    expect(screen.getByText('Settings')).toBeInTheDocument();
    expect(screen.getByText('Backup & Restore')).toBeInTheDocument();
    expect(screen.getByText('About Partio')).toBeInTheDocument();

    const select = screen.getByLabelText(/currency/i);
    await user.selectOptions(select, 'USD');

    await waitFor(async () => {
      const updated = await getSettings();
      expect(updated.currencyCode).toBe('USD');
      expect(updated.currencySymbol).toBe('$');
    });
  });
});
