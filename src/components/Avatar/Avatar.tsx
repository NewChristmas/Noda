import { useMessages } from '../LocaleProvider/useMessages';
import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';
import { User } from 'lucevias';

export type AvatarShape = 'circle' | 'square';
export type AvatarColor = 'default' | 'blue' | 'teal' | 'orange' | 'magenta' | 'purple';
export type AvatarSize = 20 | 24 | 32 | 40 | 48 | 56 | 72 | 96;
export type AvatarStatus = 'online' | 'busy' | 'away' | 'offline';

const colors: Record<AvatarColor, string> = {
  default: 'bg-fill-tertiary text-primary',
  blue: 'bg-accent-blue-100 text-accent-blue-600',
  teal: 'bg-accent-teal-100 text-accent-teal-600',
  orange: 'bg-accent-orange-100 text-accent-orange-500',
  magenta: 'bg-accent-magenta-100 text-accent-magenta-500',
  purple: 'bg-accent-purple-100 text-accent-purple-500',
};

// Square radius per size comes from the shape tokens, so data-shape restyles it; circle is always full.
const sizes: Record<AvatarSize, { box: string; square: string; text: string; icon: string; dot: string }> = {
  20: {
    box: 'size-20',
    square: 'rounded-(--shape-avatar-container-20)',
    text: 'text-c4',
    icon: '[&_svg]:size-10',
    dot: 'size-8',
  },
  24: {
    box: 'size-24',
    square: 'rounded-(--shape-avatar-container-24)',
    text: 'text-c3',
    icon: '[&_svg]:size-12',
    dot: 'size-8',
  },
  32: {
    box: 'size-32',
    square: 'rounded-(--shape-avatar-container-32)',
    text: 'text-c2',
    icon: '[&_svg]:size-16',
    dot: 'size-12',
  },
  40: {
    box: 'size-40',
    square: 'rounded-(--shape-avatar-container-40)',
    text: 'text-c1',
    icon: '[&_svg]:size-20',
    dot: 'size-12',
  },
  48: {
    box: 'size-48',
    square: 'rounded-(--shape-avatar-container-48)',
    text: 'text-p1 font-medium',
    icon: '[&_svg]:size-24',
    dot: 'size-12',
  },
  56: {
    box: 'size-56',
    square: 'rounded-(--shape-avatar-container-56)',
    text: 'font-heading text-h4',
    icon: '[&_svg]:size-28',
    dot: 'size-16',
  },
  72: {
    box: 'size-72',
    square: 'rounded-(--shape-avatar-container-72)',
    text: 'font-heading text-h3',
    icon: '[&_svg]:size-36',
    dot: 'size-16',
  },
  96: {
    box: 'size-96',
    square: 'rounded-(--shape-avatar-container-96)',
    text: 'font-heading text-h1',
    icon: '[&_svg]:size-48',
    dot: 'size-20',
  },
};

const statuses: Record<AvatarStatus, string> = {
  online: 'bg-status-success',
  busy: 'bg-status-danger',
  away: 'bg-status-warning',
  offline: 'bg-icon-disabled',
};

/** First letter of the first and last word; one letter for single names. */
export const getInitials = (name: string) => {
  const w = name.trim().split(/\s+/).filter(Boolean);
  return ((w[0]?.[0] ?? '') + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase();
};

export interface AvatarProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'color'> {
  /** Photo; falls back to initials, then the icon, if it is missing or fails to load. */
  src?: string;
  /** Person or organization name: gives the initials and the accessible name. */
  name?: string;
  /** Figma "Icon" swap, the last fallback. Defaults to a user icon. */
  icon?: ReactNode;
  shape?: AvatarShape;
  color?: AvatarColor;
  size?: AvatarSize;
  /** Figma "Status": presence dot in the bottom corner. */
  status?: AvatarStatus;
}

// The heading font sits about 1 px above the middle at these sizes.
const letterNudge: Partial<Record<AvatarSize, string>> = { 56: 'pt-2', 72: 'pt-2' };

export function Avatar({
  src,
  name,
  icon,
  shape = 'circle',
  color = 'default',
  size = 40,
  status,
  className,
  ...props
}: AvatarProps) {
  const [failed, setFailed] = useState(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new image source gets a fresh load attempt.
  useEffect(() => setFailed(false), [src]);
  const s = sizes[size];
  const initials = name ? getInitials(name) : '';
  const label = props['aria-label'] ?? name;
  const radius = shape === 'circle' ? 'rounded-full' : s.square;
  const showImage = src && !failed;
  return (
    <span
      role={label ? 'img' : undefined}
      aria-hidden={label ? undefined : true}
      {...props}
      aria-label={label && status ? `${label}, ${status}` : label}
      className={`relative inline-flex shrink-0 ${s.box} ${radius} ${className ?? ''}`}
    >
      <span
        aria-hidden
        className={`flex size-full select-none items-center justify-center overflow-hidden forced-edge forced-colors:bg-primary! forced-colors:text-inherit! ${radius} ${showImage ? 'border border-secondary' : `${colors[color]} ${s.text} ${s.icon} ${(initials && letterNudge[size]) || ''}`}`}
      >
        {showImage ? (
          <img src={src} alt="" onError={() => setFailed(true)} className="size-full object-cover" />
        ) : (
          initials || icon || <User />
        )}
      </span>
      {status && (
        <span
          aria-hidden
          data-status={status}
          className={`absolute right-0 bottom-0 rounded-full border-2 border-surface ${s.dot} ${statuses[status]}`}
        />
      )}
    </span>
  );
}

export type AvatarGroupSize = 24 | 32 | 40;

const overlap: Record<AvatarGroupSize, number> = { 24: 4, 32: 6, 40: 8 };
const GAP = 2;
/** Cuts a crescent out of an avatar where the next one overlaps it, with a 2 px gap. Works on any background, unlike a ring in the page colour. */
const cutout = (size: AvatarGroupSize): CSSProperties => {
  const r = size / 2 + GAP;
  const m = `radial-gradient(circle at ${size * 1.5 - overlap[size]}px 50%, transparent ${r}px, #000 ${r + 0.5}px)`;
  return { maskImage: m, WebkitMaskImage: m };
};

export interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement> {
  size?: AvatarGroupSize;
  /** Figma "Counter": avatars beyond this number collapse into a "+N" counter. */
  max?: number;
  /** Custom counter content; receives the number of hidden avatars. Default "+N". */
  renderCount?: (count: number) => ReactNode;
  /** Figma "Slot": Avatar elements (their size is overridden by the group). */
  children?: ReactNode;
  /** Accessible name of the group. Default "N people", counting hidden avatars too. */
  'aria-label'?: string;
}

export function AvatarGroup({
  size = 32,
  max,
  renderCount = (n) => `+${n}`,
  children,
  className,
  ...props
}: AvatarGroupProps) {
  const t = useMessages();
  const all = Children.toArray(children).filter(isValidElement) as ReactElement<AvatarProps>[];
  const shown = max === undefined ? all : all.slice(0, max);
  const hidden = all.length - shown.length;
  const last = hidden > 0 ? shown.length : shown.length - 1;
  return (
    <div
      aria-label={t('avatarGroup.label', { count: all.length })}
      {...props}
      role="group"
      className={`inline-flex ${className ?? ''}`}
    >
      {shown.map((a, i) =>
        cloneElement(a, {
          size,
          style: {
            ...(i < last ? cutout(size) : {}),
            ...(i > 0 ? { marginInlineStart: -overlap[size] } : {}),
            ...a.props.style,
          },
        }),
      )}
      {hidden > 0 && (
        <span
          role="img"
          aria-label={t('common.moreCount', { count: hidden })}
          // A circle that grows into a pill for a long number.
          style={{ marginInlineStart: shown.length ? -overlap[size] : 0, height: size, minWidth: size }}
          className={`inline-flex shrink-0 items-center justify-center rounded-full bg-fill-tertiary px-4 text-primary ${sizes[size].text} ${letterNudge[size] ?? ''}`}
        >
          {renderCount(hidden)}
        </span>
      )}
    </div>
  );
}
