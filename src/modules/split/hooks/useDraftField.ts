import { useCallback, useEffect, useRef, useState } from 'react';
import { clearDraft, getDraft, setDraft } from '@/core/db';

/**
 * Persists form draft state to IndexedDB as the user types so half-filled
 * items survive accidental tab close or reload.
 */
export function useDraftState<T extends Record<string, unknown>>(
  draftKey: string,
  initialValue: T,
) {
  const initialRef = useRef(initialValue);
  const [value, setValue] = useState<T>(initialValue);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    getDraft<T>(draftKey).then((saved) => {
      if (!active) return;
      if (saved) {
        setValue({ ...initialRef.current, ...saved });
      }
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, [draftKey]);

  const updateDraft = useCallback(
    (updater: Partial<T> | ((prev: T) => T)) => {
      setValue((prev) => {
        const next =
          typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
        setDraft(draftKey, next).catch(() => {});
        return next;
      });
    },
    [draftKey],
  );

  const resetDraft = useCallback(async () => {
    setValue(initialRef.current);
    await clearDraft(draftKey);
  }, [draftKey]);

  return { value, loaded, updateDraft, resetDraft };
}
