import { useEffect, useState } from 'react';

/**
 * The current time in milliseconds, a new one every second. Undefined on the server and in the first render of the browser,
 * so both draw the same page. With `pinned` the time stands still.
 */
export function useNow(pinned?: Date | number): number | undefined {
  const [now, setNow] = useState<number>();
  const isLive = pinned === undefined;
  useEffect(() => {
    if (!isLive) return;
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [isLive]);
  return isLive ? now : Number(pinned);
}
