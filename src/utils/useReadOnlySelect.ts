import { useRef, type ChangeEvent, type FocusEvent, type KeyboardEvent } from 'react';

/**
 * HTML has no read-only `<select>`, and a disabled one is skipped by Tab and left out of the form. These props keep it
 * focusable and lock the value. Add `pointer-events-none` as well, so that a press doesn't open the list.
 */
export function useReadOnlySelect(isReadOnly?: boolean) {
  const kept = useRef<string>(undefined);
  if (!isReadOnly) return undefined;
  return {
    'aria-readonly': true,
    onFocus: (e: FocusEvent<HTMLSelectElement>) => {
      kept.current = e.currentTarget.value;
    },
    onKeyDown: (e: KeyboardEvent<HTMLSelectElement>) => {
      if (e.key !== 'Tab' && !e.metaKey && !e.ctrlKey) e.preventDefault();
    },
    // A screen reader can still open the list by itself: the choice is put back.
    onChange: (e: ChangeEvent<HTMLSelectElement>) => {
      if (kept.current !== undefined) e.currentTarget.value = kept.current;
    },
  };
}
