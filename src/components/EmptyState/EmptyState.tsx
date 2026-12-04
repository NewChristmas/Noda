import type { HTMLAttributes, ReactNode } from 'react';
import { Heading } from 'react-aria-components';
import { FolderDashed, Lightbulb, Lock, MagnifyingGlass, WarningCircle, WifiSlash } from 'lucevias';

export type EmptyStateVariant = 'no-data' | 'no-results' | 'error' | 'offline' | 'no-access' | 'first-use';
export type EmptyStateSize = 'sm' | 'md' | 'lg';
export type EmptyStateSurface = 'none' | 'outline' | 'background';

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Figma "Type": sets the icon, its color and the default copy. */
  variant?: EmptyStateVariant;
  size?: EmptyStateSize;
  title: ReactNode;
  description?: ReactNode;
  /** One primary action at most, plus an optional secondary one. Use Button `sm` in `sm`, `md` in `md` and `lg`. */
  actions?: ReactNode;
  /** Figma "Surface". */
  surface?: EmptyStateSurface;
  /** Heading level of the title; pick the one that fits the page. */
  titleLevel?: number;
  /** Replaces the icon badge, for example with `<EmptyState.Media>` holding avatars or an illustration. */
  media?: ReactNode;
}

const icons = { 'no-data': FolderDashed, 'no-results': MagnifyingGlass, error: WarningCircle, offline: WifiSlash, 'no-access': Lock, 'first-use': Lightbulb };
const tones: Record<EmptyStateVariant, string> = {
  'no-data': 'bg-secondary text-secondary',
  'no-results': 'bg-secondary text-secondary',
  'no-access': 'bg-secondary text-secondary',
  error: 'bg-status-danger-subtle text-status-danger',
  offline: 'bg-status-warning-subtle text-status-warning',
  'first-use': 'bg-status-info-subtle text-status-info',
};
const surfaces: Record<EmptyStateSurface, string> = {
  none: '',
  outline: 'rounded-(--shape-empty-state-container) border border-secondary',
  background: 'rounded-(--shape-empty-state-container) bg-secondary',
};

const sizes: Record<EmptyStateSize, { root: string; badge: string; title: string; text: string }> = {
  sm: { root: 'max-w-280 gap-12 p-16', badge: 'size-40 [&_svg]:size-20', title: 'text-p2 font-medium', text: 'text-p3' },
  md: { root: 'max-w-360 gap-16 p-24', badge: 'size-56 [&_svg]:size-28', title: 'font-heading text-h5', text: 'text-p2' },
  lg: { root: 'max-w-440 gap-20 p-32', badge: 'size-80 [&_svg]:size-40', title: 'font-heading text-h4', text: 'text-p1' },
};

export function EmptyState({ variant = 'no-data', size = 'md', title, description, actions, surface = 'none', titleLevel = 2, media, className = '', ...props }: EmptyStateProps) {
  const s = sizes[size];
  const Icon = icons[variant];
  return (
    <div {...props} className={`flex w-full flex-col items-center text-center ${s.root} ${surfaces[surface]} ${className}`}>
      {media ?? (
        <span className={`flex shrink-0 items-center justify-center rounded-full ${s.badge} ${tones[variant]}`}>
          <Icon aria-hidden />
        </span>
      )}
      <div className="flex flex-col gap-4">
        <Heading level={titleLevel} className={`text-primary ${s.title}`}>{title}</Heading>
        {description && <p className={`m-0 text-secondary ${s.text}`}>{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center justify-center gap-8">{actions}</div>}
    </div>
  );
}

/** Custom media slot (avatars, illustration) in place of the icon badge. */
EmptyState.Media = function EmptyStateMedia({ children }: { children: ReactNode }) {
  return <div className="flex shrink-0 items-center justify-center">{children}</div>;
};
