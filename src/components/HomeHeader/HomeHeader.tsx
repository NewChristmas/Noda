import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Drape } from '../Drape/Drape';
import { hexToRgb } from '../ShaderBackground/ShaderBackground';
import './HomeHeader.css';

export type HomeHeaderVariant = 'drape' | 'glow';
export type HomeHeaderTone = 'neutral' | 'success' | 'info' | 'danger';

export interface HomeHeaderProps extends HTMLAttributes<HTMLElement> {
  /** `drape`: slow folds of coloured cloth, dark in both themes. `glow`: still light at the bottom edge, follows the theme. */
  variant?: HomeHeaderVariant;
  /** Colour of the cloth or the light. It changes smoothly, so it can follow the balance. */
  tone?: HomeHeaderTone;
  /** Your own colour instead of `tone`, as `#rrggbb`: the brand colour. A middle step works best. */
  color?: string;
  /** Your own background instead of `variant`: another shader background, a photo. The header is dark on top of it. */
  background?: ReactNode;
  /** Start of the top row: the Avatar of the person, usually inside an Icon Button that opens the profile. */
  startContent?: ReactNode;
  /** A Search Field. It takes the free width of the top row, up to 360 px. */
  search?: ReactNode;
  /** End of the top row: one or two Icon Buttons. */
  actions?: ReactNode;
  /** Anything below the row: a `plain` Balance Card with Quick Actions, a greeting, the progress of a goal. */
  children?: ReactNode;
}

// The 500 step of each scale. A shader cannot read CSS variables.
const cloths: Record<HomeHeaderTone, string> = {
  neutral: '#737373',
  success: '#008622',
  info: '#0071c3',
  danger: '#cb173c',
};

const glows: Record<HomeHeaderTone, string> = {
  neutral: 'text-(--noda-neutral-300) dark:text-(--noda-neutral-500)',
  success: 'text-(--noda-green-300) dark:text-(--noda-green-400)',
  info: 'text-(--noda-blue-300) dark:text-(--noda-blue-400)',
  danger: 'text-(--noda-red-300) dark:text-(--noda-red-400)',
};

/** A darker shade of a colour. */
const shade = (hex: string, amount: number) =>
  `#${hexToRgb(hex)
    .map((c) => Math.round(c * amount * 255))
    .map((c) => c.toString(16).padStart(2, '0'))
    .join('')}`;

// White text on glass needs 4.5 : 1 on the brightest fold, so a colour lighter than this is dimmed.
const MAX_LUMINANCE = 0.17;
const dimmed = (hex: string) => {
  const [r, g, b] = hexToRgb(hex).map((c) => c ** 2.2);
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > MAX_LUMINANCE ? shade(hex, (MAX_LUMINANCE / luminance) ** (1 / 2.2)) : hex;
};
const folds = [0.45, 0.65, 0.82, 0.95, 1, 0.92, 0.75, 0.5];

// Quick Actions on the glow: the light shows through, but labels keep enough of the surface under them.
const tileSurface = {
  '--quick-action-surface': 'color-mix(in srgb, var(--background-color-primary) 64%, transparent)',
} as CSSProperties;

/** The top of an app's home screen: profile, search and notifications, then the balance or anything else, on a living background. */
export function HomeHeader({
  variant = 'drape',
  tone = 'success',
  color,
  background,
  startContent,
  search,
  actions,
  children,
  className,
  style,
  ...props
}: HomeHeaderProps) {
  const isCloth = !background && variant === 'drape';
  const cloth = dimmed(color ?? cloths[tone]);
  return (
    <header
      data-theme={background || isCloth ? 'dark' : undefined}
      {...props}
      style={variant === 'glow' ? { ...tileSurface, ...style } : style}
      className={cx(
        'relative isolate flex w-full flex-col gap-24 overflow-hidden rounded-b-(--shape-sheet-container) bg-primary px-16 pt-[max(16px,env(safe-area-inset-top))] pb-16 text-primary',
        className,
      )}
    >
      {background && (
        <div aria-hidden className="absolute inset-0 -z-10 *:size-full">
          {background}
          {/* Keeps text readable on any picture. */}
          <div className="absolute inset-0 bg-(--noda-neutral-900)/60" />
        </div>
      )}
      {isCloth && (
        <div aria-hidden className="noda-home-header-cloth">
          <Drape
            className="size-full"
            colors={folds.map((amount) => shade(cloth, amount))}
            backgroundColor="#171717"
            scale={2.6}
            rotation={24}
            contrast={0.7}
            distortion={1.3}
            brightness={0.76}
            speed={0.7}
            dpr={1}
            pointerScope="parent"
          />
        </div>
      )}
      {!background && variant === 'glow' && (
        <div aria-hidden className={cx('noda-home-header-glow', glows[tone])} style={color ? { color } : undefined} />
      )}
      {(startContent || search || actions) && (
        <div className="flex items-center gap-8">
          {startContent && <div className="flex shrink-0 items-center">{startContent}</div>}
          <div className="ms-auto min-w-0 max-w-360 flex-1">{search}</div>
          {actions && <div className="flex shrink-0 items-center gap-8">{actions}</div>}
        </div>
      )}
      {children}
    </header>
  );
}
