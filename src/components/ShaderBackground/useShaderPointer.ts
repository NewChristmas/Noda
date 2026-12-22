import { useEffect, useRef, type MutableRefObject, type RefObject } from 'react';

/** Pointer state in shader space: centred on the box, y up, height = 1 (x runs ±aspect/2). */
export interface ShaderPointer {
  /** Eased position. */
  x: number;
  y: number;
  /** Eased velocity in shader units per second. */
  vx: number;
  vy: number;
  /** 0–1: eases in while the pointer is over the box, out after it leaves. */
  k: number;
  /** 0–1 pulse that jumps to 1 on press and decays. */
  press: number;
  /** Where the last press happened. */
  px: number;
  py: number;
  /** Seconds since the last press (large before the first one). */
  sincePress: number;
}

interface Options {
  /** Track the box itself or its parent (when the background sits under other content). */
  scope?: 'self' | 'parent';
  enabled?: boolean;
  /** Called on every press, after the state is updated. */
  onPress?: () => void;
}

/**
 * Pointer tracking shared by the Noda backgrounds. Listens on the container (or its parent), keeps raw targets,
 * and `step(delta)` eases them every frame. Off under reduced motion. Returns `true` from `step` while anything still moves.
 */
export function useShaderPointer(
  container: RefObject<HTMLElement | null>,
  wake: MutableRefObject<() => void>,
  { scope = 'self', enabled = true, onPress }: Options = {},
) {
  const state = useRef<ShaderPointer>({ x: 0, y: 0, vx: 0, vy: 0, k: 0, press: 0, px: 0, py: 0, sincePress: 99 });
  const target = useRef({ x: 0, y: 0, vx: 0, vy: 0, inside: false, t: 0, seen: false });
  const opts = useRef({ enabled, onPress });
  opts.current = { enabled, onPress };

  useEffect(() => {
    const self = container.current;
    const el = scope === 'parent' ? self?.parentElement : self;
    if (!self || !el) return;
    const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const toSpace = (e: PointerEvent) => {
      const r = self.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / r.width - 0.5) * (r.width / r.height),
        y: 0.5 - (e.clientY - r.top) / r.height,
      };
    };
    const move = (e: PointerEvent) => {
      if (!opts.current.enabled || reduced()) return;
      const t = target.current;
      const p = toSpace(e);
      const now = performance.now();
      if (t.seen && now - t.t < 120) {
        const dt = Math.max(now - t.t, 8) / 1000;
        const lim = (v: number) => Math.max(-6, Math.min(6, v));
        t.vx = lim((p.x - t.x) / dt);
        t.vy = lim((p.y - t.y) / dt);
      }
      if (!t.inside && !t.seen) Object.assign(state.current, { x: p.x, y: p.y });
      Object.assign(t, { x: p.x, y: p.y, t: now, inside: true, seen: true });
      wake.current();
    };
    const leave = () => {
      target.current.inside = false;
      wake.current();
    };
    const down = (e: PointerEvent) => {
      if (!opts.current.enabled || reduced()) return;
      const p = toSpace(e);
      Object.assign(state.current, { press: 1, px: p.x, py: p.y, sincePress: 0 });
      opts.current.onPress?.();
      wake.current();
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    el.addEventListener('pointerdown', down);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('pointerdown', down);
    };
  }, [container, scope, wake]);

  /** Eases the pointer; call once per frame from `onFrame`. */
  const step = (delta: number) => {
    const s = state.current;
    const t = target.current;
    const e = 1 - Math.exp(-delta * 9);
    s.x += (t.x - s.x) * e;
    s.y += (t.y - s.y) * e;
    s.vx += (t.vx - s.vx) * e;
    s.vy += (t.vy - s.vy) * e;
    t.vx *= Math.exp(-delta * 6);
    t.vy *= Math.exp(-delta * 6);
    s.k += ((t.inside && opts.current.enabled ? 1 : 0) - s.k) * (1 - Math.exp(-delta * 4));
    s.press *= Math.exp(-delta * 2.5);
    s.sincePress += delta;
    if (s.k < 0.001) s.k = 0;
    if (s.press < 0.001) s.press = 0;
    return s.k > 0 || s.press > 0 || Math.abs(s.vx) + Math.abs(s.vy) > 0.001;
  };

  return { pointer: state, step };
}
