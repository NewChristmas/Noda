import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode, type RefObject } from 'react';
import { LayoutGroup, MotionConfig, motion } from 'motion/react';
import {
  Button as AriaButton,
  Dialog,
  DialogTrigger,
  Link as AriaLink,
  Popover,
  type LinkProps as AriaLinkProps,
} from 'react-aria-components';
import { CaretDown, CaretLeft, X } from 'lucevias';
import { IconButton, type IconButtonProps } from '../IconButton/IconButton';
import { useMessages } from '../LocaleProvider/useMessages';
import { cx } from '../../utils/cx';

export type NavbarVariant = 'desktop' | 'mobile';

export type NavbarButtonVariant = 'filled' | 'plain';

const ButtonsContext = createContext<NavbarButtonVariant>('filled');
const VariantContext = createContext<NavbarVariant>('desktop');

export interface NavbarProps {
  /** Figma "Type": desktop bar or mobile top bar. For the mobile bottom bar use `TabBar`. */
  variant?: NavbarVariant;
  /** Accessible name of the `<nav>` landmark (default "Main"). */
  'aria-label'?: string;
  /** desktop: `NavbarBrand`. mobile: the page title, a `NavbarMenu` or a `NavbarProgress`. */
  start?: ReactNode;
  /** mobile: the button before the title: a menu button or a `NavbarBackButton`. */
  menu?: ReactNode;
  /** Figma "Actions": search, notifications, avatar, the main button. */
  endContent?: ReactNode;
  /** desktop: where the links stand. `center` keeps them in the middle of the bar. */
  align?: 'start' | 'center';
  /** Colour of the page under the bar. On a `secondary` page the buttons of the bar turn light. */
  surface?: 'primary' | 'secondary';
  /** Look of every `NavbarButton` in the bar: on its own surface, or the icon alone. A button can override it. */
  buttons?: NavbarButtonVariant;
  /** The main thing on the page, in short: the balance, the total. It shows in the bar once `summaryOf` has scrolled away. */
  summary?: ReactNode;
  /** The part of the page that `summary` stands for. */
  summaryOf?: RefObject<HTMLElement | null>;
  /** desktop: `NavbarLink`s and `NavbarMenu`s. */
  children?: ReactNode;
  className?: string;
}

/** `scrolled`: the page has moved under the bar. `passed`: the target is above the bottom edge of the bar. */
function useScrolled(target?: RefObject<HTMLElement | null>) {
  const bar = useRef<HTMLElement>(null);
  const [state, setState] = useState({ scrolled: false, passed: false });
  useEffect(() => {
    const measure = () => {
      if (!bar.current) return;
      const box = bar.current.getBoundingClientRect();
      const page = bar.current.nextElementSibling?.getBoundingClientRect();
      const scrolled = !!page && box.bottom - page.top > 1;
      const passed = !!target?.current && target.current.getBoundingClientRect().bottom <= box.bottom;
      setState((s) => (s.scrolled === scrolled && s.passed === passed ? s : { scrolled, passed }));
    };
    measure();
    // Scroll events don't bubble; on the way down the window hears every scrolling container.
    window.addEventListener('scroll', measure, {
      capture: true,
      passive: true,
    });
    window.addEventListener('resize', measure);
    return () => {
      window.removeEventListener('scroll', measure, { capture: true });
      window.removeEventListener('resize', measure);
    };
  }, [target]);
  return [bar, state] as const;
}

const swap =
  'transition-[opacity,translate] duration-(--duration-slow) ease-enter motion-reduce:translate-none motion-reduce:transition-none';

/** Long text is cut with an ellipsis, but the 4 px focus ring of a button inside is not. */
const truncateAroundRing = '-m-4 max-w-[calc(100%+8px)] min-w-0 truncate p-4';

/** Figma Navbar. Sticky and frosted: the page shows through as soft colour while it scrolls. */
export function Navbar({
  variant = 'desktop',
  'aria-label': label,
  start,
  menu,
  endContent,
  align = 'start',
  surface = 'primary',
  buttons = 'filled',
  summary,
  summaryOf,
  children,
  className,
}: NavbarProps) {
  const t = useMessages();
  const group = useId();
  const mobile = variant === 'mobile';
  const [bar, { scrolled, passed }] = useScrolled(summaryOf);
  const showSummary = !!summary && passed;
  return (
    <VariantContext.Provider value={variant}>
      <ButtonsContext.Provider value={buttons}>
        <header
          ref={bar}
          data-scrolled={scrolled || undefined}
          className={cx(
            'sticky top-0 z-sticky border-b bg-(--navbar-surface) transition-colors duration-(--duration-medium) ease-standard motion-reduce:transition-none',
            'supports-backdrop-filter:bg-[color-mix(in_srgb,var(--navbar-surface)_80%,transparent)] supports-backdrop-filter:backdrop-blur-xl supports-backdrop-filter:backdrop-saturate-150',
            surface === 'primary'
              ? '[--navbar-surface:var(--background-color-primary)] [--navbar-button-surface:var(--background-color-secondary)]'
              : '[--navbar-surface:var(--background-color-secondary)] [--navbar-button-surface:var(--background-color-primary)]',
            scrolled ? 'border-secondary' : 'border-transparent',
            mobile
              ? 'box-content grid h-64 grid-cols-[1fr_minmax(0,auto)_1fr] items-center gap-12 pt-[var(--navbar-safe-area,env(safe-area-inset-top))]'
              : align === 'center'
                ? 'grid h-72 grid-cols-[1fr_auto_1fr] items-center gap-32 px-32'
                : 'flex h-72 items-center gap-32 px-32',
            // Without a surface the icon itself, not its 48 px button, stands on the 16 px margin of the page.
            mobile && (buttons === 'plain' ? 'px-4' : 'px-16'),
            className,
          )}
        >
          {mobile ? (
            <>
              <div className="flex items-center">{menu}</div>
              <div className="grid min-w-0 items-center justify-items-center text-h5 font-medium text-primary *:[grid-area:1/1]">
                <div
                  inert={showSummary}
                  className={cx(truncateAroundRing, swap, showSummary && '-translate-y-8 opacity-0')}
                >
                  {start}
                </div>
                {summary && (
                  <div
                    aria-hidden={!showSummary}
                    inert={!showSummary}
                    className={cx(truncateAroundRing, swap, !showSummary && 'translate-y-8 opacity-0')}
                  >
                    {summary}
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              {/* Never narrower than the brand, or the links would run into it. */}
              <div className="flex shrink-0 items-center gap-16">
                {start}
                {summary && (
                  <div
                    aria-hidden={!showSummary}
                    inert={!showSummary}
                    className={cx(
                      'min-w-0 truncate border-l border-secondary pl-16 text-p2 text-primary',
                      swap,
                      !showSummary && 'translate-y-8 opacity-0',
                    )}
                  >
                    {summary}
                  </div>
                )}
              </div>
              <nav aria-label={label ?? t('common.main')} className="h-full">
                {/* The active underline slides from link to link when the page changes. */}
                <MotionConfig reducedMotion="user">
                  <LayoutGroup id={group}>
                    <ul className="flex h-full">{children}</ul>
                  </LayoutGroup>
                </MotionConfig>
              </nav>
            </>
          )}
          <div className={cx('flex items-center justify-end', mobile ? 'gap-8' : 'ml-auto gap-12')}>{endContent}</div>
        </header>
      </ButtonsContext.Provider>
    </VariantContext.Provider>
  );
}

export interface NavbarMenuProps {
  /** The name of the section: it is the button in the bar and the title of the open panel. */
  title: ReactNode;
  /** A short line under the title of the panel. */
  description?: ReactNode;
  /** The panel: quick actions, links to the parts of the section. */
  children?: ReactNode;
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  className?: string;
}

/**
 * A section that opens into a panel. mobile: the title grows into the panel and stays in place.
 * desktop: a link of the bar, the panel drops below it.
 */
export function NavbarMenu({ title, description, children, className, ...props }: NavbarMenuProps) {
  const t = useMessages();
  const button = useRef<HTMLButtonElement>(null);
  const [width, setWidth] = useState(320);
  const mobile = useContext(VariantContext) === 'mobile';
  const trigger = (
    <DialogTrigger
      {...props}
      onOpenChange={(open) => {
        const bar = button.current?.closest('header')?.clientWidth ?? 320;
        if (open) setWidth(Math.min(mobile ? 400 : 360, bar - 16));
        props.onOpenChange?.(open);
      }}
    >
      <AriaButton
        ref={button}
        className={cx(
          'flex max-w-full min-w-0 cursor-default items-center gap-4 rounded-(--shape-navbar-link-container) px-16 outline-none press-scale',
          mobile
            ? 'h-48 text-h5 font-medium text-primary data-focus-visible:focus-ring data-hovered:bg-state-hover data-pressed:bg-state-pressed'
            : 'h-full text-p1 text-secondary data-focus-visible:focus-ring-inset data-hovered:text-primary aria-expanded:text-primary',
          'transition-[color,background-color,scale,box-shadow] duration-(--duration-fast) ease-standard motion-reduce:transition-none',
          className,
        )}
      >
        <span className="truncate">{title}</span>
        <CaretDown aria-hidden className="size-16 shrink-0 text-icon-secondary caret-turn" />
      </AriaButton>
      {/* The panel lies over the bar: its first line covers the button. */}
      <Popover
        placement="bottom"
        offset={mobile ? -52 : 4}
        containerPadding={8}
        style={{ width }}
        className={cx(
          'overflow-hidden rounded-(--shape-popover-body) bg-overlay text-primary shadow-3 outline-none dark:shadow-[0_0_0_1px_var(--border-color-secondary),var(--shadow-3)]',
          '[clip-path:inset(-80px_-80px_-80px_-80px)] origin-top transition-[clip-path,opacity] duration-(--duration-slow) ease-enter motion-reduce:transition-opacity',
          'data-entering:opacity-0 data-exiting:opacity-0 data-exiting:duration-(--duration-medium) data-exiting:ease-exit',
          mobile
            ? 'data-entering:[clip-path:inset(0_25%_calc(100%-56px)_25%_round_24px)] data-exiting:[clip-path:inset(0_25%_calc(100%-56px)_25%_round_24px)]'
            : 'data-entering:[clip-path:inset(0_0_100%_0_round_24px)] data-exiting:[clip-path:inset(0_0_100%_0_round_24px)]',
        )}
      >
        <Dialog aria-label={typeof title === 'string' ? title : undefined} className="outline-none">
          {({ close }) => (
            <>
              {mobile && (
                <div className="grid min-h-56 grid-cols-[48px_1fr_48px] items-center px-8 text-center">
                  <IconButton
                    variant="ghost"
                    size="lg"
                    icon={<X aria-hidden />}
                    aria-label={t('common.close')}
                    onPress={close}
                  />
                  <div className="min-w-0">
                    <div className="truncate text-h5 font-medium">{title}</div>
                    {description && <div className="truncate text-p3 text-secondary">{description}</div>}
                  </div>
                </div>
              )}
              {/* Rows inside take the colour of the panel: in the dark theme it is lighter than the page. */}
              <div className="flex flex-col gap-8 p-8 [--quick-action-surface:var(--background-color-tertiary)] [--background-color-primary:var(--background-color-overlay)] enter-rise [--enter-duration:var(--duration-slow)]">
                {children}
              </div>
            </>
          )}
        </Dialog>
      </Popover>
    </DialogTrigger>
  );
  return mobile ? trigger : <li className="h-full">{trigger}</li>;
}

export interface NavbarProgressProps {
  /** The current step, from 1. */
  value: number;
  /** How many steps there are. */
  max: number;
  /** Read by a screen reader: "Step 2 of 4". */
  'aria-label': string;
}

/** Steps of a flow in the middle of the bar. The bar of a finished step fills from the start. */
export function NavbarProgress({ value, max, 'aria-label': label }: NavbarProgressProps) {
  return (
    <div role="img" aria-label={label} className="flex gap-4">
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className="h-6 w-32 overflow-hidden rounded-full bg-tertiary forced-edge">
          <span
            className={cx(
              'block h-full origin-left rounded-full bg-accent transition-[scale] duration-(--duration-slow) ease-standard motion-reduce:transition-none',
              i < value ? 'scale-x-100' : 'scale-x-0',
            )}
          />
        </span>
      ))}
    </div>
  );
}

export interface NavbarButtonProps extends Omit<IconButtonProps, 'variant' | 'size' | 'className'> {
  /** By default the button follows `buttons` of the bar. */
  variant?: NavbarButtonVariant;
}

/** An icon button of the bar: 48 on mobile, 40 on desktop, with or without its own surface. */
export function NavbarButton({ variant, ...props }: NavbarButtonProps) {
  const mobile = useContext(VariantContext) === 'mobile';
  const look = useContext(ButtonsContext);
  return (
    <IconButton
      {...props}
      variant="ghost"
      size={mobile ? 'lg' : 'md'}
      className={(variant ?? look) === 'filled' ? 'bg-(--navbar-button-surface)' : undefined}
    />
  );
}

export interface NavbarBackButtonProps extends Omit<NavbarButtonProps, 'icon'> {
  /** `close` on the first step of a flow, `back` on the next ones. One icon turns into the other. */
  action?: 'back' | 'close';
}

/** The button before the title: leaves the page or goes one step back. */
export function NavbarBackButton({ action = 'back', ...props }: NavbarBackButtonProps) {
  const icon = (shown: boolean, turn: string) =>
    cx(
      '[grid-area:1/1] flex transition-[opacity,rotate,scale] duration-(--duration-medium) ease-standard motion-reduce:rotate-none motion-reduce:transition-opacity',
      !shown && `scale-50 opacity-0 ${turn}`,
    );
  return (
    <NavbarButton
      {...props}
      icon={
        <span aria-hidden className="grid">
          <span className={icon(action === 'back', 'rotate-90')}>
            <CaretLeft />
          </span>
          <span className={icon(action === 'close', '-rotate-90')}>
            <X />
          </span>
        </span>
      }
    />
  );
}

/** Logo mark and product name. */
export function NavbarBrand({ mark, children, href }: { mark: ReactNode; children?: ReactNode; href?: string }) {
  const inner = (
    <>
      <span
        aria-hidden
        className="grid size-40 place-items-center rounded-(--shape-navbar-logo) bg-accent text-h5 font-medium text-on-color"
      >
        {mark}
      </span>
      {children && <span className="text-h5 font-medium whitespace-nowrap text-primary">{children}</span>}
    </>
  );
  const cls =
    'flex shrink-0 items-center gap-8 rounded-(--shape-navbar-link-container) outline-none data-focus-visible:focus-ring';
  return href ? (
    <AriaLink href={href} className={cls}>
      {inner}
    </AriaLink>
  ) : (
    <div className={cls}>{inner}</div>
  );
}

export interface NavbarLinkProps extends Omit<AriaLinkProps, 'children' | 'className'> {
  /** Figma "State = selected": the current page. Sets `aria-current="page"`. */
  isActive?: boolean;
  children?: ReactNode;
}

/** Figma Navbar Link. */
export function NavbarLink({ isActive, children, ...props }: NavbarLinkProps) {
  return (
    <li className="h-full">
      <AriaLink
        {...props}
        aria-current={isActive ? 'page' : undefined}
        className={cx(
          'relative flex h-full cursor-pointer items-center rounded-(--shape-navbar-link-container) px-16 text-p1 outline-none',
          'transition-[color,box-shadow] duration-(--duration-fast) ease-standard motion-reduce:transition-none',
          // Inset: the link is as tall as the bar, and the bar touches the top of the window.
          'data-focus-visible:focus-ring-inset data-hovered:text-primary',
          isActive ? 'font-medium text-primary' : 'text-secondary',
        )}
      >
        {children}
        {isActive && (
          <motion.span
            layoutId="navbar-active"
            transition={{ type: 'spring', bounce: 0.1, duration: 0.35 }}
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-2 rounded-t-2 bg-accent"
          />
        )}
      </AriaLink>
    </li>
  );
}
