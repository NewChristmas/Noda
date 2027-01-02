import { useCallback, useSyncExternalStore } from 'react';

/** Whether a media query matches, kept up to date. `onServer` is the answer while there is no window. */
export function useMediaQuery(query: string, onServer = false) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = matchMedia(query);
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => matchMedia(query).matches,
    () => onServer,
  );
}
