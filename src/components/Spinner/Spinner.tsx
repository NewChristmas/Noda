import { useMessages } from '../LocaleProvider/useMessages';
export type SpinnerSize = 'sm' | 'md' | 'lg' | 'xl';
export type SpinnerColor = 'current' | 'accent' | 'success' | 'warning' | 'danger';

export interface SpinnerProps {
  /** Figma sizes 16 / 24 / 32 / 40 px, or a pixel number (used by Button and Icon Button to match their icon size). */
  size?: SpinnerSize | number;
  /** `current` inherits the text color, so it fits inside buttons and colored surfaces. */
  color?: SpinnerColor;
  className?: string;
  /** Accessible name of the loading state. */
  'aria-label'?: string;
}

const boxes: Record<SpinnerSize, number> = { sm: 16, md: 24, lg: 32, xl: 40 };

const colors: Record<SpinnerColor, string> = {
  current: '',
  accent: 'text-(color:--background-color-accent)',
  success: 'text-(color:--background-color-status-success)',
  warning: 'text-(color:--background-color-status-warning)',
  danger: 'text-(color:--background-color-status-danger)',
};

export function Spinner({ size = 'md', color = 'current', className = '', 'aria-label': labelProp }: SpinnerProps) {
  const t = useMessages();
  const label = labelProp ?? t('common.loading');
  const px = typeof size === 'number' ? size : boxes[size];
  // Stroke grows with the size: 2 px up to 16, 3 px up to 32, 4 px above. Drawn in a 24 viewBox, so scale it.
  const sw = ((px <= 16 ? 2 : px <= 32 ? 3 : 4) * 24) / px;
  const r = 12 - sw / 2;
  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 24 24"
      fill="none"
      role="status"
      aria-label={label}
      className={`shrink-0 animate-spin [animation-duration:800ms] motion-reduce:animate-pulse ${colors[color]} ${className}`}
    >
      <circle cx="12" cy="12" r={r} className="stroke-(--border-color-secondary)" strokeWidth={sw} />
      <path
        d={`M${12 + r} 12A${r} ${r} 0 0 0 12 ${12 - r}`}
        stroke="currentColor"
        strokeWidth={sw}
        strokeLinecap="round"
      />
    </svg>
  );
}
