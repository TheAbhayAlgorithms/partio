import { useId } from 'react';
import type { InputHTMLAttributes } from 'react';
import { DEFAULT_CURRENCY } from '../utils/currency';

export interface AmountInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'inputMode'> {
  label?: string;
  currencySymbol?: string;
  error?: string;
  hint?: string;
}

/**
 * Numeric keypad amount input with currency prefix and tabular figures.
 */
export function AmountInput({
  label,
  currencySymbol = DEFAULT_CURRENCY.symbol,
  error,
  hint,
  id,
  className = '',
  ...props
}: AmountInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-text">
          {label}
        </label>
      )}
      <div
        className={[
          'flex min-h-[44px] items-center rounded-xl border bg-surface px-3 transition-colors',
          error
            ? 'border-danger focus-within:border-danger'
            : 'border-border focus-within:border-accent',
        ].join(' ')}
      >
        <span
          className="mr-2 select-none text-sm font-medium text-text-muted"
          aria-hidden="true"
        >
          {currencySymbol}
        </span>
        <input
          id={inputId}
          type="text"
          inputMode="decimal"
          pattern="[0-9]*[.]?[0-9]*"
          aria-invalid={error ? 'true' : undefined}
          className={[
            'w-full bg-transparent py-2.5 text-sm text-text tabular-nums',
            'placeholder:text-text-muted focus:outline-none',
            className,
          ].join(' ')}
          {...props}
        />
      </div>
      {error && (
        <p className="text-xs text-danger" role="alert">
          {error}
        </p>
      )}
      {!error && hint && <p className="text-xs text-text-muted">{hint}</p>}
    </div>
  );
}
