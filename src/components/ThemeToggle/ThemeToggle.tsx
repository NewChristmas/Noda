import { useId, useState } from 'react';
import {
  ToggleButton as AriaToggleButton,
  composeRenderProps,
  type ToggleButtonProps as AriaToggleButtonProps,
} from 'react-aria-components';
import './ThemeToggle.css';
import { useMessages } from '../LocaleProvider/useMessages';
import { cx } from '../../utils/cx';

export type ThemeToggleVariant = 'ghost' | 'outline' | 'secondary';
export type ThemeToggleSize = 'sm' | 'md' | 'lg';

export interface ThemeToggleProps extends Omit<AriaToggleButtonProps, 'children'> {
  variant?: ThemeToggleVariant;
  size?: ThemeToggleSize;
  /** Accessible name. The button is a toggle: "selected" means the dark theme is on. */
  'aria-label'?: string;
}

const variants: Record<ThemeToggleVariant, string> = {
  ghost: 'text-primary data-hovered:bg-state-hover data-pressed:bg-state-pressed',
  outline:
    'border border-strong text-primary data-hovered:border-strong-hover data-hovered:bg-state-hover data-pressed:bg-state-pressed',
  secondary: 'bg-fill-tertiary text-primary data-hovered:state-hover data-pressed:state-pressed',
};

const sizes: Record<ThemeToggleSize, string> = {
  sm: 'size-32 [&_svg]:size-16',
  md: 'size-40 [&_svg]:size-20',
  lg: 'size-48 [&_svg]:size-24',
};

const rays = [0, 45, 90, 135, 180, 225, 270, 315];

/**
 * A sun that turns into a moon. It only shows and reports the state (`isSelected` = dark);
 * switch the theme in `onChange`, optionally through `useThemeTransition` for the circular reveal.
 */
export function ThemeToggle({
  variant = 'ghost',
  size = 'md',
  className,
  onChange,
  'aria-label': labelProp,
  ...props
}: ThemeToggleProps) {
  const t = useMessages();
  const label = labelProp ?? t('themeToggle.label');
  const mask = `noda-tt-${useId().replace(/:/g, '')}`;
  // Each switch replays a soft ring that bursts out of the button (a new key remounts it); none on first render.
  const [flips, setFlips] = useState(0);
  return (
    <AriaToggleButton
      {...props}
      onChange={(v) => {
        setFlips((n) => n + 1);
        onChange?.(v);
      }}
      aria-label={label}
      className={composeRenderProps(className, (cn) =>
        cx(
          'relative inline-flex shrink-0 cursor-default items-center justify-center rounded-(--shape-icon-button-container) outline-none',
          'transition-[background-color,border-color,box-shadow,scale] duration-(--duration-fast) ease-standard motion-reduce:transition-none',
          'data-pressed:scale-[0.94] data-focus-visible:focus-ring data-disabled:opacity-50',
          variants[variant],
          sizes[size],
          cn,
        ),
      )}
    >
      <svg viewBox="0 0 24 24" aria-hidden className="noda-theme-toggle-svg" fill="currentColor">
        <mask id={mask}>
          <rect width="24" height="24" fill="#fff" />
          <circle className="noda-tt-cut" cx="17" cy="7" r="7" fill="#000" />
        </mask>
        <circle className="noda-tt-disc" cx="12" cy="12" r="8" mask={`url(#${mask})`} />
        <g className="noda-tt-rays" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
          {rays.map((a) => (
            <line key={a} x1="12" y1="2" x2="12" y2="4.25" transform={`rotate(${a} 12 12)`} />
          ))}
        </g>
      </svg>
      {flips > 0 && <span key={flips} aria-hidden className="noda-tt-burst" />}
    </AriaToggleButton>
  );
}
