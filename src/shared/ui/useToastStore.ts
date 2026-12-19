import { create } from 'zustand';
import { generateId } from '../utils/id';

export type ToastVariant = 'info' | 'success' | 'warning' | 'error';

export interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastState {
  toasts: ToastItem[];
  showToast: (
    message: string,
    options?: {
      variant?: ToastVariant;
      durationMs?: number;
      actionLabel?: string;
      onAction?: () => void;
    },
  ) => string;
  dismissToast: (id: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  showToast: (message, options = {}) => {
    const id = generateId();
    const {
      variant = 'info',
      durationMs = options.onAction ? 10000 : 4000,
      actionLabel,
      onAction,
    } = options;

    set((state) => ({
      toasts: [...state.toasts, { id, message, variant, actionLabel, onAction }],
    }));

    if (durationMs > 0) {
      setTimeout(() => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      }, durationMs);
    }

    return id;
  },
  dismissToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },
}));
