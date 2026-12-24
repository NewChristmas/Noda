import { cdp } from 'vitest/browser';

/**
 * A real finger for `*.touch.test.tsx`: Chromium gets the touches through its debugging protocol and handles them like
 * those of a screen. It hit-tests, sends pointer and touch events, captures the pointer, starts to scroll and cancels the
 * pointer, or makes a click. Events a test dispatches itself skip all of that, and so do the bugs that live there.
 */

type Point = { x: number; y: number };
type Target = Element | Point;

interface Session {
  send(
    method: 'Input.dispatchTouchEvent',
    params: { type: string; touchPoints: (Point & { id: number })[] },
  ): Promise<unknown>;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const frame = () => new Promise((r) => requestAnimationFrame(r));

/** The middle of an element, or the point itself. */
const pointOf = (target: Target): Point => {
  if (!(target instanceof Element)) return target;
  const r = target.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};

/** Tests run in a frame that Vitest may shift and scale; the protocol counts from the corner of the window. */
const toWindow = ({ x, y }: Point): Point => {
  const box = window.frameElement?.getBoundingClientRect();
  if (!box) return { x, y };
  return { x: box.left + (x * box.width) / innerWidth, y: box.top + (y * box.height) / innerHeight };
};

const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel', points: Point[]) =>
  (cdp() as unknown as Session).send('Input.dispatchTouchEvent', {
    type,
    touchPoints: points.map((point, id) => ({ ...toWindow(point), id })),
  });

/** Puts one finger or several on the screen. End with `lift` or `cancel`, or the next test starts with a finger down. */
export async function press(...targets: Target[]) {
  let points = targets.map(pointOf);
  await touch('touchStart', points);
  return {
    /** Moves every finger by its own `[x, y]`, in equal steps, one per frame. */
    async move(by: [x: number, y: number][], steps = 8) {
      const from = points;
      for (let i = 1; i <= steps; i++) {
        points = from.map((p, n) => ({ x: p.x + (by[n][0] * i) / steps, y: p.y + (by[n][1] * i) / steps }));
        await touch('touchMove', points);
        await frame();
      }
    },
    lift: () => touch('touchEnd', []),
    /** The system takes the gesture over: a call comes in, or the finger slides into the edge that goes to the home screen. */
    cancel: () => touch('touchCancel', []),
  };
}

export async function tap(target: Target) {
  const finger = await press(target);
  await finger.lift();
}

/** Holds still for `ms`, then lifts. */
export async function hold(target: Target, ms: number) {
  const finger = await press(target);
  await wait(ms);
  await finger.lift();
}

/** One finger from `target`, `x` px to the right and `y` px down. Fewer `steps` make a faster swipe. */
export async function swipe(target: Target, { x = 0, y = 0, steps }: { x?: number; y?: number; steps?: number }) {
  const finger = await press(target);
  await finger.move([[x, y]], steps);
  await finger.lift();
}
