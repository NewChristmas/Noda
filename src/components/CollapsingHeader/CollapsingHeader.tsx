import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { CaretLeft } from 'lucevias';
import { IconButton } from '../IconButton/IconButton';
import { useMessages } from '../LocaleProvider/useMessages';
import { cx } from '../../utils/cx';
import './CollapsingHeader.css';

export interface CollapsingHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The name of the page: large in the header, small in the bar. With your own `header` only in the bar. */
  title: ReactNode;
  /** A short line above the large title: the kind of thing the page is about. */
  eyebrow?: ReactNode;
  /** A photo (`<img alt="">`) or a shader background behind the large title. It fills the header. */
  media?: ReactNode;
  /** Height of the header with `media`, px. */
  height?: number;
  /** Your own large header instead of `title`, `eyebrow` and `media`: a Home Header or a Page Header. */
  header?: ReactNode;
  /** The text in the bar when it differs from the title: the balance of a wallet. */
  barTitle?: ReactNode;
  /** Shows the back button and runs when it is pressed. With your own `header` it appears together with the bar. */
  onBack?: () => void;
  /** Accessible name of the back button; defaults to "Back". Say where it leads: "Back to trips". */
  backLabel?: string;
  /** One or two Icon Buttons at the end of the bar: `glass` over `media`, `ghost` without it. */
  actions?: ReactNode;
  /** Runs when the header turns into the bar and back. */
  onCollapsedChange?: (isCollapsed: boolean) => void;
  /** The page itself. The bar stays on top while it scrolls. */
  children?: ReactNode;
}

// The bar takes over a little before the header is gone, so there is always a title on screen.
const COLLAPSED_AT = 0.85;

/** How far up the page is pulled past its top, px: only browsers with a rubber band go there. */
function overscroll(el: HTMLElement) {
  for (let p = el.parentElement; p; p = p.parentElement) if (p.scrollTop < 0) return -p.scrollTop;
  return Math.max(0, -window.scrollY);
}

/**
 * A large header that turns into a slim bar as the page scrolls. It wraps the page and works in any scrolling
 * container or in the window itself.
 */
export function CollapsingHeader({
  title,
  eyebrow,
  media,
  height = 280,
  header,
  barTitle,
  onBack,
  backLabel,
  actions,
  onCollapsedChange,
  children,
  className,
  ...props
}: CollapsingHeaderProps) {
  const t = useMessages();
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const large = useRef<HTMLDivElement>(null);
  const [isCollapsed, setCollapsed] = useState(false);

  // Scroll moves CSS variables, not React state: only turning into the bar and back renders.
  useEffect(() => {
    const measure = () => {
      if (!root.current || !bar.current || !large.current) return;
      const barBox = bar.current.getBoundingClientRect();
      const largeBox = large.current.getBoundingClientRect();
      const distance = Math.max(1, largeBox.height - barBox.height);
      const progress = Math.min(1, Math.max(0, (barBox.top - largeBox.top) / distance));
      root.current.style.setProperty('--collapse', progress.toFixed(3));
      const stretch = overscroll(root.current);
      root.current.style.setProperty('--stretch', `${stretch}px`);
      root.current.style.setProperty('--title-scale', String(1 + stretch / 1000));
      setCollapsed(progress >= COLLAPSED_AT);
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (large.current) observer.observe(large.current);
    // Scroll events don't bubble; on the way down the window hears every scrolling container.
    window.addEventListener('scroll', measure, { capture: true, passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', measure, { capture: true });
    };
  }, []);

  const latestOnChange = useRef(onCollapsedChange);
  useEffect(() => {
    latestOnChange.current = onCollapsedChange;
  });
  const reported = useRef(false);
  useEffect(() => {
    if (reported.current === isCollapsed) return;
    reported.current = isCollapsed;
    latestOnChange.current?.(isCollapsed);
  }, [isCollapsed]);

  // Your own header has its buttons in it, so the bar stays away until it is needed.
  const isBarHidden = !!header && !isCollapsed;
  return (
    <div
      {...props}
      ref={root}
      data-collapsed={isCollapsed || undefined}
      className={cx('noda-collapsing-header relative text-primary', className)}
    >
      {/* No height of its own: the bar lies over the header. */}
      <div className="sticky top-0 z-sticky h-0">
        <div
          ref={bar}
          inert={isBarHidden || undefined}
          // Over the picture the buttons are light in both themes, like the title.
          data-theme={media && !header && !isCollapsed ? 'dark' : undefined}
          className={cx('noda-collapsing-header-bar text-primary', isBarHidden && 'opacity-0')}
        >
          <div aria-hidden className="noda-collapsing-header-surface" />
          {onBack && (
            <IconButton
              variant={media ? 'glass' : 'ghost'}
              icon={<CaretLeft aria-hidden />}
              aria-label={backLabel ?? t('pageHeader.back')}
              onPress={onBack}
            />
          )}
          {/* The large title is the heading; this is a copy of it for the eyes. */}
          <div aria-hidden className="noda-collapsing-header-bar-title min-w-0 flex-1 truncate text-p1 font-medium">
            {barTitle ?? title}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-8">{actions}</div>}
        </div>
      </div>
      <div ref={large}>
        {header ?? (
          <div
            data-theme={media ? 'dark' : undefined}
            style={media ? { minHeight: height } : undefined}
            className={cx(
              'noda-collapsing-header-large relative isolate flex flex-col justify-end px-16 pb-16 text-primary',
              // Room for the bar, which has the buttons.
              onBack || actions || media ? 'pt-[calc(56px+env(safe-area-inset-top))]' : 'pt-16',
            )}
          >
            {media && (
              <div aria-hidden className="noda-collapsing-header-media">
                {media}
              </div>
            )}
            <div className="noda-collapsing-header-title flex flex-col gap-4 break-words">
              {eyebrow && <p className="m-0 text-p2 text-secondary">{eyebrow}</p>}
              <h1 className="m-0 font-heading text-h2">{title}</h1>
            </div>
          </div>
        )}
      </div>
      {children}
    </div>
  );
}
