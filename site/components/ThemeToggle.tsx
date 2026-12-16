'use client';
import { useEffect, useRef, useState } from 'react';
import { ThemeToggle as Toggle, useThemeTransition } from '../.generated/theme-toggle';

/** Site theme: light or dark on <html>, remembered. The new theme opens as a circle from the button. Demo frames follow it. */
export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const transition = useThemeTransition();
  useEffect(() => setDark(document.documentElement.dataset.theme === 'dark'), []);
  return (
    <div ref={ref} className="contents">
      <Toggle
        size="md"
        variant="ghost"
        aria-label="Dark theme"
        isSelected={dark}
        onChange={(on: boolean) => {
          const next = on ? 'dark' : 'light';
          transition(
            () => {
              document.documentElement.dataset.theme = next;
              localStorage.setItem('noda-theme', next);
              setDark(on);
            },
            { origin: ref.current?.querySelector('button') ?? null },
          );
        }}
      />
    </div>
  );
}
