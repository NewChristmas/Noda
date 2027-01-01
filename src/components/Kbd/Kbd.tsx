import type { HTMLAttributes } from 'react';

export type KbdVariant = 'default' | 'light';

export interface KbdProps extends HTMLAttributes<HTMLElement> {
  variant?: KbdVariant;
}

const variants: Record<KbdVariant, string> = {
  default: 'border border-primary bg-fill-secondary',
  light: 'border border-primary',
};

/** One key. Compose with `Kbd.Abbr` (modifier symbol, give it a `title`) and `Kbd.Content` (key text). */
export function Kbd({ variant = 'default', className, ...props }: KbdProps) {
  return (
    <kbd
      {...props}
      className={`inline-flex h-24 shrink-0 items-center justify-center gap-2 rounded-(--shape-kbd-container) px-8 py-2 font-body text-p2 font-medium whitespace-nowrap text-secondary ${variants[variant]} ${className ?? ''}`}
    />
  );
}

/** Figma "Modifier": a symbol such as ⌘. The `title` carries the readable name ("Command"). */
Kbd.Abbr = function KbdAbbr({ className, ...props }: HTMLAttributes<HTMLElement> & { title: string }) {
  return <abbr {...props} className={`no-underline ${className ?? ''}`} />;
};

/** Figma "Key". */
Kbd.Content = function KbdContent(props: HTMLAttributes<HTMLSpanElement>) {
  return <span {...props} />;
};
