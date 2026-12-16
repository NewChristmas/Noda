import { useEffect, useState } from 'react';

/**
 * Counts 0, 1, … `count - 1`, 0, … every `interval` ms. Stops while `paused` or while the tab is hidden,
 * so nothing runs in the background.
 */
export function useLoop(count: number, interval = 2000, paused = false) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (paused || count < 2) return;
    let id = 0;
    const start = () => {
      window.clearInterval(id);
      if (!document.hidden) id = window.setInterval(() => setIndex((i) => (i + 1) % count), interval);
    };
    start();
    document.addEventListener('visibilitychange', start);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', start);
    };
  }, [count, interval, paused]);
  return index % Math.max(count, 1);
}
