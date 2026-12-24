/**
 * Watches a story for movement. `npm run test:motion` turns on "reduce motion" and fails a story in which something still
 * moves: only color and opacity may animate then (see Foundations → Motion).
 *
 * Three ways to move, three checks:
 * - CSS animations and transitions announce themselves with events;
 * - `element.animate()` is wrapped;
 * - scripts that write a new position on every frame are seen by a MutationObserver, and canvases by their draw calls.
 */

/** Keyframes and transitions of these properties are movement. */
const MOVING =
  /^(transform|translate|scale|rotate|(min-|max-)?(width|height|inline-size|block-size)|top|right|bottom|left|inset|margin|padding|offset-|background-position|clip-path|stroke-dash|grid-template|flex-basis|font-size)/;
/** SVG attributes that hold a position or a shape. */
const SHAPE = ['d', 'x', 'y', 'x1', 'x2', 'y1', 'y2', 'cx', 'cy', 'r', 'points', 'transform', 'width', 'height'];
/** This many frames in a row, with nobody touching the page, is an animation. A layout that settles takes one or two. */
const FRAMES = 5;
/** Frames a script may skip and still be the same animation. Without a graphics card a shader draws only a few times a second. */
const GAP = 2;
const CANVAS_GAP = 30;
/** Watched after the story and its `play` are done: an entrance has started by then, and an endless loop still runs. */
const TAIL = 250;
/** A story with a canvas is watched longer, for the same reason. */
const CANVAS_TAIL = 1000;
const INPUT = ['pointermove', 'pointerdown', 'pointerup', 'touchmove', 'touchend', 'mousemove', 'wheel', 'scroll'];

const kebab = (name: string) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const describe = (el: Element) => {
  const name = el.getAttribute('aria-label') ?? el.getAttribute('data-slot') ?? el.getAttribute('class') ?? '';
  return `<${el.tagName.toLowerCase()} ${name.slice(0, 100)}>`;
};

/** Moving properties whose value differs between the keyframes. */
function movingProperties(effect: AnimationEffect | null) {
  if (!(effect instanceof KeyframeEffect) || Number(effect.getComputedTiming().activeDuration) <= 1) return [];
  const frames = effect.getKeyframes();
  const names = new Set(frames.flatMap((frame) => Object.keys(frame)));
  return [...names].filter(
    (name) => MOVING.test(kebab(name)) && new Set(frames.map((frame) => String(frame[name]))).size > 1,
  );
}

export function watchMotion() {
  const found = new Set<string>();
  const report = (el: Element, how: string) => found.add(`  ${how}: ${describe(el)}`);
  const undo: (() => void)[] = [];
  const listen = (type: string, run: (event: Event) => void) => {
    document.addEventListener(type, run, true);
    undo.push(() => document.removeEventListener(type, run, true));
  };

  // CSS.
  listen('transitionrun', (event) => {
    const { propertyName } = event as TransitionEvent;
    if (MOVING.test(propertyName)) report(event.target as Element, `transition of ${propertyName}`);
  });
  listen('animationstart', (event) => {
    const el = event.target as Element;
    const { animationName } = event as AnimationEvent;
    for (const animation of el.getAnimations({ subtree: true })) {
      if (!(animation instanceof CSSAnimation) || animation.animationName !== animationName) continue;
      const names = movingProperties(animation.effect);
      if (names.length) report(el, `@keyframes ${animationName} (${names.join(', ')})`);
    }
  });

  // element.animate().
  const { animate } = Element.prototype;
  Element.prototype.animate = function (...args) {
    const animation = animate.apply(this, args);
    const names = movingProperties(animation.effect);
    if (names.length) report(this, `animate() of ${names.join(', ')}`);
    return animation;
  };
  undo.push(() => {
    Element.prototype.animate = animate;
  });

  // A new value on every frame. What follows the pointer or the scroll is an answer to the person, not an animation.
  let frame = 0;
  let lastInput = Number.NEGATIVE_INFINITY;
  for (const type of INPUT) listen(type, () => (lastInput = frame));
  const runs = new WeakMap<Element, { last: number; count: number }>();
  const step = (el: Element, how: string, gap = GAP) => {
    if (frame - lastInput <= gap) return;
    const run = runs.get(el) ?? { last: Number.NEGATIVE_INFINITY, count: 0 };
    if (run.last === frame) return;
    run.count = frame - run.last <= gap ? run.count + 1 : 1;
    run.last = frame;
    runs.set(el, run);
    if (run.count === FRAMES) report(el, how);
  };

  let raf = requestAnimationFrame(function tick() {
    frame++;
    raf = requestAnimationFrame(tick);
  });
  undo.push(() => cancelAnimationFrame(raf));

  const positions = new WeakMap<Element, string>();
  const position = (el: Element) =>
    [...((el as HTMLElement).style ?? [])]
      .filter((name) => MOVING.test(name) || name.startsWith('--'))
      .map((name) => `${name}: ${(el as HTMLElement).style.getPropertyValue(name)}`)
      .join('; ');
  const observer = new MutationObserver((records) => {
    for (const { target, attributeName } of records) {
      const el = target as Element;
      if (attributeName === 'style') {
        const now = position(el);
        if (positions.get(el) === now) continue;
        positions.set(el, now);
        step(el, `style on every frame (${now.slice(0, 80)})`);
      } else if (el instanceof SVGElement) step(el, `${attributeName} on every frame`);
    }
  });
  observer.observe(document, { subtree: true, attributes: true, attributeFilter: ['style', ...SHAPE] });
  undo.push(() => observer.disconnect());

  // Canvases: shaders draw, a 2D picture is cleared first. The heaviest shaders are too slow without a graphics card to be
  // noticed, but all of them run on ShaderBackground, and the light ones (Gradient Background) are.
  let hasCanvas = false;
  const watchCanvas = <T extends { canvas: HTMLCanvasElement | OffscreenCanvas }>(prototype: T, name: keyof T) => {
    const original = prototype[name] as (...args: unknown[]) => unknown;
    const watched = function (this: T, ...args: unknown[]) {
      // A map redraws when its tiles arrive; that is not an animation.
      if (this.canvas instanceof HTMLCanvasElement && !this.canvas.closest('[data-map-root]')) {
        hasCanvas = true;
        step(this.canvas, 'canvas drawn again and again', CANVAS_GAP);
      }
      return original.apply(this, args);
    };
    prototype[name] = watched as T[keyof T];
    undo.push(() => {
      prototype[name] = original as T[keyof T];
    });
  };
  for (const { prototype } of [WebGLRenderingContext, WebGL2RenderingContext]) {
    watchCanvas(prototype, 'drawArrays');
    watchCanvas(prototype, 'drawElements');
  }
  watchCanvas(CanvasRenderingContext2D.prototype, 'clearRect');

  return {
    /** Watches a little longer and returns what moved. */
    async stop() {
      await new Promise((resolve) => setTimeout(resolve, hasCanvas ? CANVAS_TAIL : TAIL));
      for (const run of undo) run();
      return [...found];
    },
  };
}
