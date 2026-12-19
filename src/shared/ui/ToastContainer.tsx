import { X } from 'lucide-react';
import { useToastStore } from './useToastStore';
import type { ToastVariant } from './useToastStore';

const VARIANT_CLASSES: Record<ToastVariant, string> = {
  info: 'border-border bg-surface-elevated text-text',
  success: 'border-success/30 bg-surface-elevated text-text',
  warning: 'border-warning/30 bg-surface-elevated text-text',
  error: 'border-danger/30 bg-surface-elevated text-text',
};

export function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts);
  const dismissToast = useToastStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-20 left-4 right-4 z-50 flex flex-col items-center gap-2 sm:bottom-6 sm:left-auto sm:right-6 sm:w-96 sm:items-end"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={[
            'pointer-events-auto flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 shadow-lg',
            VARIANT_CLASSES[toast.variant],
          ].join(' ')}
        >
          <p className="text-sm font-medium">{toast.message}</p>
          <div className="flex items-center gap-1.5">
            {toast.actionLabel && toast.onAction && (
              <button
                type="button"
                onClick={() => {
                  toast.onAction?.();
                  dismissToast(toast.id);
                }}
                className="min-h-[36px] rounded-lg px-2.5 text-sm font-semibold text-accent hover:bg-accent-subtle"
              >
                {toast.actionLabel}
              </button>
            )}
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-text-muted hover:bg-surface-subtle hover:text-text"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
