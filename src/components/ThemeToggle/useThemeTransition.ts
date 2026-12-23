import { useCallback } from 'react';
import { flushSync } from 'react-dom';
import { toMs } from '../../utils/toMs';

export interface ThemeTransitionOptions {
  /** Where the circle starts: an element (its centre) or a point in viewport pixels. Default: the centre of the screen. */
  origin?: Element | { x: number; y: number } | null;
  /** Duration in ms. Default: the `--duration-slower` token × 1.2 (600 ms). */
  duration?: number;
}

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { ready: Promise<void>; finished: Promise<void> };
};

function token(name: string, fallback: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

/**
 * Switches the theme with a circular reveal from a point, using the View Transitions API.
 * `update` must change the theme (for example set `data-theme` or call a state setter); it runs inside `flushSync`
 * so React commits it before the snapshot. Without View Transitions support, or under reduced motion, `update`
 * runs at once with no animation.
 */
export function useThemeTransition() {
  return useCallback((update: () => void, { origin, duration }: ThemeTransitionOptions = {}) => {
    const doc = document as ViewTransitionDocument;
    if (!doc.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      update();
      return;
    }
    let x = innerWidth / 2;
    let y = innerHeight / 2;
    if (origin instanceof Element) {
      const r = origin.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    } else if (origin) ({ x, y } = origin);
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const root = document.documentElement;
    root.classList.add('noda-theme-transition');
    const t = doc.startViewTransition(() => flushSync(update));
    t.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        {
          duration: duration ?? toMs(token('--duration-slower', '500ms')) * 1.2,
          easing: token('--ease-standard', 'ease-in-out'),
          pseudoElement: '::view-transition-new(root)',
        },
      );
    });
    t.finished.finally(() => root.classList.remove('noda-theme-transition'));
  }, []);
}
