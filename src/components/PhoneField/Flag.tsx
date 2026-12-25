import { useEffect, useSyncExternalStore } from 'react';
import { flagLoaders } from './flags';

// Lazy on purpose: every flag is its own chunk (0.8 MB in all). Plain string modules, so any bundler can load them.
// Shown through <img>, so ids inside SVGs never clash.
const cache = new Map<string, string>();
const listeners = new Set<() => void>();
const subscribe = (onLoad: () => void) => {
  listeners.add(onLoad);
  return () => void listeners.delete(onLoad);
};

const toSrc = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

/** A country flag from the Figma set, loaded on first use. `name` is the file name: "russia", "united-kingdom". */
export function Flag({ name, size = 20, className = '' }: { name: string; size?: 16 | 20 | 24; className?: string }) {
  // The server has no flags loaded, so it and the first client render agree on the grey square.
  const src = useSyncExternalStore(
    subscribe,
    () => cache.get(name),
    () => undefined,
  );
  useEffect(() => {
    if (cache.has(name)) return;
    flagLoaders[name]?.().then(({ default: svg }) => {
      cache.set(name, toSrc(svg));
      for (const notify of listeners) notify();
    });
  }, [name]);
  const box = { 16: 'size-16', 20: 'size-20', 24: 'size-24' }[size];
  // Empty grey square while loading keeps the layout still.
  return src ? (
    <img
      src={src}
      alt=""
      aria-hidden
      width={size}
      height={size}
      className={`${box} shrink-0 rounded-4 object-cover ${className}`}
    />
  ) : (
    <span aria-hidden className={`${box} shrink-0 rounded-4 bg-fill-tertiary ${className}`} />
  );
}
