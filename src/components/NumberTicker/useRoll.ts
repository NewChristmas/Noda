import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { ROWS, rollPath } from './rollPath';

/** Same curve as `--ease-standard`: the Web Animations API does not read CSS variables. */
const EASING = 'cubic-bezier(0.2, 0, 0, 1)';

/** CSS offset that puts a row of the strip into the window. */
export const rowOffset = (row: number) => `translateY(${(-100 * row) / ROWS}%)`;

/** The row a strip shows right now, halfway through a roll too. */
function currentRow(strip: HTMLElement) {
  const height = strip.offsetHeight;
  return height ? (-new DOMMatrixReadOnly(getComputedStyle(strip).transform).m42 / height) * ROWS : 0;
}

const canAnimate = (el: Element) =>
  'animate' in el && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// `useLayoutEffect` sets the zeros before the first paint; on the server there is nothing to paint.
const useBeforePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Rolls every `[data-digit]` strip inside `ref` to its digit. The strips already rest on the right digit through
 * their own styles and the animation only plays on top, so without motion the number is simply there.
 * The first roll starts from zeros and waits until the number is on screen.
 */
export function useRoll(
  ref: RefObject<HTMLElement | null>,
  value: number,
  text: string,
  { duration, delay }: { duration: number; delay: number },
) {
  const seen = useRef(false);
  const previous = useRef(value);
  const rolls = useRef(new Map<HTMLElement, { digit: number; animation?: Animation }>());

  // A new duration or delay applies to the next roll and does not restart this one, so only `text` is a dependency.
  useBeforePaint(() => {
    const root = ref.current;
    if (!root) return;
    // By size, not by sign: −5 → −6 shows a bigger number, so its digits roll up too.
    const up = Math.abs(value) >= Math.abs(previous.current);
    previous.current = value;
    const animated = canAnimate(root);
    const next: typeof rolls.current = new Map();
    for (const strip of root.querySelectorAll<HTMLElement>('[data-digit]')) {
      const digit = Number(strip.dataset.digit);
      const last = rolls.current.get(strip);
      if (seen.current && last?.digit === digit) {
        next.set(strip, last);
        continue;
      }
      const running = last?.animation?.playState === 'running';
      const start = running ? currentRow(strip) : (last?.digit ?? 0);
      last?.animation?.cancel();
      // Before the number has been seen, and for a column that has just appeared, the roll counts in from 0.
      const countIn = !seen.current || !last;
      const [from, to] = rollPath(countIn ? 0 : start, digit, countIn || up);
      if (!animated || from === to) {
        next.set(strip, { digit });
        continue;
      }
      const animation = strip.animate([{ transform: rowOffset(from) }, { transform: rowOffset(to) }], {
        duration,
        delay: seen.current ? 0 : delay,
        easing: EASING,
        fill: 'backwards',
      });
      if (!seen.current) animation.pause();
      next.set(strip, { digit, animation });
    }
    rolls.current = next;
  }, [text]);

  useEffect(() => {
    const root = ref.current;
    if (!root || seen.current) return;
    if (!('IntersectionObserver' in window)) {
      seen.current = true;
      return;
    }
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      seen.current = true;
      for (const { animation } of rolls.current.values()) animation?.play();
      io.disconnect();
    });
    io.observe(root);
    return () => io.disconnect();
  }, [ref]);
}
