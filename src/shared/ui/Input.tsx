import { useId } from 'react';
import type { InputHTMLAttributes } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export function Input({
  label,
  error,
  hint,
  id,
  className = '',
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-text"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={error ? 'true' : undefined}
        className={[
          'min-h-[44px] w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-text',
          'placeholder:text-text-muted transition-colors',
          error
            ? 'border-danger focus:border-danger'
            : 'border-border focus:border-accent',
          className,
        ].join(' ')}
        {...props}
      />
      {error && (
        <p className="text-xs text-danger" role="alert">
          {error}
        </p>
      )}
      {!error && hint && (
        <p className="text-xs text-text-muted">{hint}</p>
      )}
    </div>
  );
}
