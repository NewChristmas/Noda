'use client';
import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucevias';

/** Site theme: light or dark on <html>, remembered. Demo frames follow it unless a demo has its own override. */
export function ThemeToggle() {
  const [theme, setTheme] = useState<'light' | 'dark' | null>(null);
  useEffect(() => setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'), []);
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button
      type="button"
      aria-label={`Switch to ${next} mode`}
      onClick={() => {
        document.documentElement.dataset.theme = next;
        localStorage.setItem('noda-theme', next);
        setTheme(next);
      }}
      className="flex size-36 items-center justify-center rounded-full text-icon-secondary outline-none transition-colors duration-(--duration-fast) hover:bg-state-hover hover:text-icon-primary focus-visible:focus-ring [&_svg]:size-18"
    >
      {theme === 'dark' ? <Moon aria-hidden /> : <Sun aria-hidden />}
    </button>
  );
}
