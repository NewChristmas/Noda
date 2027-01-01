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
    params: { type: string; touchPoints: (Point & { id: number })[]; timestamp?: number },
  ): Promise<unknown>;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const frame = () => new Promise((r) => requestAnimationFrame(r));
/**
 * The browser finds what is under a finger by the last frame it drew. An element that has only just rendered is not in it
 * on a slow machine, and the touch lands on what was there before. A person can't touch what is not on the screen yet.
 */
const drawn = async () => {
  await frame();
  await frame();
  await frame();
};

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

/** `time` is when the touch happened, in seconds like `Date.now() / 1000`. Without it, the moment the browser gets it. */
const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel', points: Point[], time?: number) =>
  (cdp() as unknown as Session).send('Input.dispatchTouchEvent', {
    type,
    touchPoints: points.map((point, id) => ({ ...toWindow(point), id })),
    ...(time !== undefined && { timestamp: time }),
  });

/**
 * Lifts every finger and waits until the page has handled it. Once the browser takes a swipe for a scroll, it reports the
 * lift before the page gets to it, and on a busy machine the test would look at what was there before.
 */
const lift = async () => {
  const handled = new Promise<void>((resolve) => {
    const done = () => {
      window.removeEventListener('touchend', done, true);
      // After the other listeners of the same event.
      setTimeout(resolve);
    };
    window.addEventListener('touchend', done, true);
    // An element that left the page under the finger takes the event with it.
    setTimeout(done, 1000);
  });
  await touch('touchEnd', []);
  await handled;
};

/** Puts one finger or several on the screen. End with `lift` or `cancel`, or the next test starts with a finger down. */
/**
 * A person touches what stands still. An element that is still sliding in or scrolling into view would be touched where
 * it was a moment ago, and the touch lands on what is there now. Waits until every target keeps its place over two frames.
 */
const still = async (targets: Target[]) => {
  const place = () => JSON.stringify(targets.map(pointOf));
  const until = performance.now() + 15_000;
  let last = place();
  while (performance.now() < until) {
    await frame();
    await frame();
    const now = place();
    if (now === last) return;
    last = now;
  }
};

export async function press(...targets: Target[]) {
  await drawn();
  await still(targets);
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
    lift,
    /** Lifts and touches the same place at once, with no frames in between as two `press` calls have. */
    async again() {
      await touch('touchEnd', []);
      await touch('touchStart', points);
    },
    /** The system takes the gesture over: a call comes in, or the finger slides into the edge that goes to the home screen. */
    cancel: () => touch('touchCancel', []),
  };
}

export async function tap(target: Target) {
  const finger = await press(target);
  await finger.lift();
}

/**
 * Two taps 100 ms apart by the time written in the events. Two `tap` calls are as far apart as the machine is slow, and on
 * a busy one that is longer than a double tap may take.
 */
export async function doubleTap(target: Target) {
  await drawn();
  const point = pointOf(target);
  const start = Date.now() / 1000;
  for (const time of [start, start + 0.1]) {
    await touch('touchStart', [point], time);
    await touch('touchEnd', [], time + 0.03);
  }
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
