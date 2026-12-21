import { useEffect, useRef } from 'react';
import './RollingText.css';

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

export interface RollingTextProps {
  /** Already formatted text, such as "12 500,50" or "0:59". Digits roll, other characters change in place. */
  text: string;
  /** New characters fade in. Off for the first render so a page does not animate on load. */
  enter?: boolean;
  className?: string;
}

/**
 * Internal: the visual part of an animated number. It is `aria-hidden`; the caller renders the readable value.
 * Characters are keyed from the right, so the ones, tens and hundreds keep their columns when the number grows.
 */
export function RollingText({ text, enter = true, className }: RollingTextProps) {
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
  }, []);
  // Remembers, per character slot, whether it appeared after the first render; only those play the enter animation.
  const born = useRef(new Map<string, boolean>());
  const chars = [...text];
  const keys = chars.map((ch, i) => `${DIGITS.includes(ch) ? 'd' : 'c'}${chars.length - i}`);
  for (const k of keys) if (!born.current.has(k)) born.current.set(k, enter && mounted.current);
  for (const k of [...born.current.keys()]) if (!keys.includes(k)) born.current.delete(k);
  return (
    <span aria-hidden className={`inline-flex whitespace-pre ${className ?? ''}`}>
      {chars.map((ch, i) => {
        const key = keys[i];
        const animateIn = born.current.get(key) ? ' noda-roll-enter' : '';
        const d = DIGITS.indexOf(ch);
        if (d < 0)
          return (
            <span key={key} className={`inline-block${animateIn}`}>
              {ch}
            </span>
          );
        return (
          <span key={key} className={`noda-roll${animateIn}`}>
            <span className="noda-roll-column" style={{ transform: `translateY(-${d * 10}%)` }}>
              {DIGITS.map((n) => (
                <span key={n}>{n}</span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
