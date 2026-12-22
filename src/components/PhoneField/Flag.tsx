import { useEffect, useState } from 'react';
import { flagLoaders } from './flags';

// Lazy on purpose: every flag is its own chunk (4.8 MB in all). Plain string modules, so any bundler can load them.
// Shown through <img>, so ids inside SVGs never clash.
const cache = new Map<string, string>();

const toSrc = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

/** A country flag from the Figma set, loaded on first use. `name` is the file name: "russia", "united-kingdom". */
export function Flag({ name, size = 20, className = '' }: { name: string; size?: 16 | 20 | 24; className?: string }) {
  const [src, setSrc] = useState(() => cache.get(name));
  useEffect(() => {
    const hit = cache.get(name);
    if (hit) return setSrc(hit);
    setSrc(undefined);
    let live = true;
    flagLoaders[name]?.().then(({ default: svg }) => {
      const s = toSrc(svg);
      cache.set(name, s);
      if (live) setSrc(s);
    });
    return () => {
      live = false;
    };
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
    <span aria-hidden className={`${box} shrink-0 rounded-4 bg-tertiary ${className}`} />
  );
}
