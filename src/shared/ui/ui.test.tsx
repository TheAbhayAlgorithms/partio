import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AmountInput, Button, ConfirmDialog, EmptyState } from './index';

describe('shared UI components', () => {
  it('renders Button and handles click', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Add Item</Button>);
    await user.click(screen.getByRole('button', { name: 'Add Item' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders AmountInput with decimal inputMode and currency symbol', () => {
    render(<AmountInput label="Total" currencySymbol="₹" placeholder="0.00" />);
    const input = screen.getByLabelText('Total');
    expect(input).toHaveAttribute('inputmode', 'decimal');
    expect(screen.getByText('₹')).toBeInTheDocument();
  });

  it('renders ConfirmDialog and calls onConfirm', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onClose = vi.fn();
    render(
      <ConfirmDialog
        open={true}
        onClose={onClose}
        onConfirm={onConfirm}
        title="Delete item?"
        message="This cannot be undone."
        confirmLabel="Delete"
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders EmptyState with title and description', () => {
    render(<EmptyState title="No splits yet" description="Create your first split." />);
    expect(screen.getByText('No splits yet')).toBeInTheDocument();
    expect(screen.getByText('Create your first split.')).toBeInTheDocument();
  });
});
