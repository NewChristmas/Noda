import { useMessages } from '../LocaleProvider/useMessages';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { useScrollFade } from '../../utils/useScrollFade';
import { Button as AriaButton, Link as AriaLink } from 'react-aria-components';

export type FloatingTocPlacement = 'right' | 'left';
export type FloatingTocTriggerMode = 'hover' | 'press';

export interface FloatingTocItem {
  /** `id` of the section element on the page; the link target. */
  id: string;
  label: string;
  /** Figma "Level": 1 to 3 (indent 8 / 20 / 32 px, bar 16 / 13 / 10 px). */
  level?: 1 | 2 | 3;
  isDisabled?: boolean;
}

export interface FloatingTocProps {
  /** Figma "Items": sections in page order. */
  items: FloatingTocItem[];
  /** Figma "Placement": the side of the screen; the panel opens toward the content. */
  placement?: FloatingTocPlacement;
  /** Figma "Open" (controlled) and `defaultOpen`. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Figma "Trigger mode": `hover` opens after 200 ms and closes after 300 ms (mouse only); `press` only on click. Press always works. */
  triggerMode?: FloatingTocTriggerMode;
  /** Figma "Heading": the panel title; `false` hides it. */
  heading?: string | false;
  /** Accessible name of the trigger and of the `<nav>`. */
  'aria-label'?: string;
  /** Where the TOC sits along the edge: `center` (default), `top` or `bottom` (24 px from the edge). The open list lines up with it. */
  align?: 'top' | 'center' | 'bottom';
  /** `fixed` (default) pins it to the screen. `absolute` pins it to the nearest positioned box, for a TOC inside a panel or a preview that scrolls on its own. */
  strategy?: 'fixed' | 'absolute';
  /** Controlled active section id. By default it follows the page scroll. */
  activeId?: string;
  className?: string;
}

const barWidth = { 1: 'w-16', 2: 'w-13', 3: 'w-10' };
/** Least distance to the top and the bottom edge, px. */
const EDGE = 24;
const indent = { 1: 'pl-8', 2: 'pl-20', 3: 'pl-32' };

/** Figma Floating TOC: a column of bars that opens into a list of the page sections. Fixed to the screen edge by default; `strategy="absolute"` keeps it inside its own box, `align` moves it along the edge. */
export function FloatingToc({
  items,
  placement = 'right',
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  triggerMode = 'hover',
  heading: headingProp,
  'aria-label': labelProp,
  activeId,
  align = 'center',
  strategy = 'fixed',
  className,
}: FloatingTocProps) {
  const t = useMessages();
  const heading = headingProp === undefined ? t('floatingToc.heading') : headingProp;
  const label = labelProp ?? t('floatingToc.label');
  const [openState, setOpenState] = useState(defaultOpen);
  const open = openProp ?? openState;
  const [seen, setSeen] = useState(items[0]?.id);
  const active = activeId ?? seen;
  const activeIndex = items.findIndex((i) => i.id === active);
  const seenRef = useRef(seen);
  seenRef.current = seen;
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);
  const { ref: list, ...fade } = useScrollFade<HTMLDivElement>({ size: 32 });
  const timer = useRef<number>(undefined);
  const setOpen = (o: boolean) => {
    setOpenState(o);
    onOpenChange?.(o);
  };
  const left = placement === 'left';

  // The section in the upper part of the viewport is active. IntersectionObserver, no scroll listeners.
  const ids = items.map((i) => i.id).join();
  // biome-ignore lint/correctness/useExhaustiveDependencies: `ids` stands for `items`.
  useEffect(() => {
    const inView = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) inView.add(e.target.id);
          else {
            inView.delete(e.target.id);
            // Scrolling up past a heading: the previous section becomes active.
            if (!inView.size && e.boundingClientRect.top > (e.rootBounds?.top ?? 0))
              setSeen(items[Math.max(0, items.findIndex((i) => i.id === e.target.id) - 1)]?.id);
          }
        }
        const first = items.find((i) => inView.has(i.id));
        if (first) setSeen(first.id);
      },
      { rootMargin: '0px 0px -60% 0px' },
    );
    for (const i of items) {
      const el = document.getElementById(i.id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [ids]);

  // How far the reader is through the active section (0–1): the active bar fills with it, so the TOC moves with every scroll.
  const [progress, setProgress] = useState(0);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `ids` stands for `items`.
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const els = items.map((i) => document.getElementById(i.id));
      const first = els.find(Boolean);
      if (!first) return;
      let sc: HTMLElement | null = first.parentElement;
      while (sc && !/(auto|scroll)/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement;
      const box = sc ? sc.getBoundingClientRect() : { top: 0, height: innerHeight };
      const line = box.top + box.height * 0.4;
      const i = items.findIndex((x) => x.id === (activeId ?? seenRef.current));
      const top = els[i]?.getBoundingClientRect().top;
      if (top === undefined) return;
      const end =
        els[i + 1]?.getBoundingClientRect().top ??
        top +
          Math.max(
            1,
            (sc?.scrollHeight ?? document.documentElement.scrollHeight) -
              ((sc?.scrollTop ?? scrollY) + (top - box.top)),
          );
      setProgress(Math.min(1, Math.max(0, (line - top) / Math.max(1, end - top))));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    addEventListener('scroll', onScroll, { capture: true, passive: true });
    addEventListener('resize', onScroll);
    onScroll();
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('scroll', onScroll, { capture: true });
      removeEventListener('resize', onScroll);
    };
  }, [ids, activeId]);

  // The list is no taller than the screen, or than the box the TOC is pinned to, and opens at the active section.
  const [room, setRoom] = useState<number>();
  // biome-ignore lint/correctness/useExhaustiveDependencies: `room` changes the height of the list, so the active section is found again.
  useLayoutEffect(() => {
    if (!open) return;
    const box = root.current?.offsetParent;
    setRoom(strategy === 'absolute' && box ? box.clientHeight - 2 * EDGE : undefined);
    const el = list.current;
    const link = el?.querySelector<HTMLElement>('a[aria-current]');
    if (el && link) el.scrollTop = link.offsetTop - (el.clientHeight - link.offsetHeight) / 2;
  }, [open, strategy, room, list]);

  const schedule = (o: boolean, ms: number) => {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(o), ms);
  };
  const mouse = (fn: () => void) => (e: React.PointerEvent) => {
    if (triggerMode === 'hover' && e.pointerType === 'mouse') fn();
  };

  const links = () => [...(root.current?.querySelectorAll<HTMLElement>('a[href]:not([aria-disabled])') ?? [])];
  const go = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    });
    if (!el.hasAttribute('tabindex')) el.tabIndex = -1;
    el.focus({ preventScroll: true });
  };

  if (!items.length) return null;
  return (
    <div
      ref={root}
      data-placement={placement}
      data-open={open || undefined}
      className={`${strategy === 'absolute' ? 'absolute' : 'fixed'} z-floating flex max-h-[calc(100%-48px)] flex-col ${{ top: 'top-24', center: 'top-1/2 -translate-y-1/2', bottom: 'bottom-24' }[align]} ${left ? 'left-16' : 'right-16'} ${className ?? ''}`}
      onPointerEnter={mouse(() => schedule(true, 200))}
      onPointerLeave={mouse(() => schedule(false, 300))}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          setOpen(false);
          root.current?.querySelector('button')?.focus();
        }
        if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && open) {
          const l = links();
          const i = l.indexOf(document.activeElement as HTMLElement);
          l[(i + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length]?.focus();
          e.preventDefault();
        }
      }}
    >
      <AriaButton
        aria-label={label}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={panelId}
        onPress={(e) => {
          clearTimeout(timer.current);
          setOpen(!open);
          // Keyboard: move into the list once it is visible.
          if (!open && (e.pointerType === 'keyboard' || e.pointerType === 'virtual'))
            setTimeout(() => (root.current?.querySelector<HTMLElement>('a[aria-current]') ?? links()[0])?.focus(), 50);
        }}
        className={`flex min-h-0 w-32 cursor-pointer flex-col rounded-(--shape-floating-toc-trigger-container) px-4 py-2 outline-none data-focus-visible:focus-ring ${left ? 'items-start' : 'items-end'}`}
      >
        {items.map((i, idx) => (
          // Passed sections stay lit, the active bar widens and fills with the reading progress, the rest stay quiet.
          // The gaps shrink when there are more bars than fit.
          <span key={i.id} aria-hidden className="flex h-14 min-h-3 items-center">
            <span
              className={`relative h-2 overflow-hidden rounded-2 transition-[width,background-color] duration-(--duration-medium) ease-standard motion-reduce:transition-none ${
                i.id === active
                  ? 'w-24 bg-(--border-color-strong)'
                  : `${barWidth[i.level ?? 1]} ${idx < activeIndex ? 'bg-(--color-icon-secondary)' : 'bg-(--border-color-strong)'}`
              }`}
            >
              {i.id === active && (
                <span
                  className={`absolute inset-y-0 bg-accent ${left ? 'left-0' : 'right-0'}`}
                  style={{ width: `${Math.max(12, progress * 100)}%` }}
                />
              )}
            </span>
          </span>
        ))}
      </AriaButton>
      <nav
        id={panelId}
        aria-label={label}
        className={`absolute ${{ top: 'top-0', center: 'top-1/2 -translate-y-1/2', bottom: 'bottom-0' }[align]} w-232 transition-[opacity,visibility] duration-(--duration-fast) ease-standard motion-reduce:transition-none ${left ? 'left-full ml-8' : 'right-full mr-8'} ${open ? 'visible opacity-100' : 'invisible opacity-0'}`}
      >
        {/* No card: the page shows through nothing but the soft edge around the list, so the text on the page does not mix with it. */}
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-8 rounded-(--shape-floating-toc-content-container) bg-primary blur-[8px]"
        />
        <div
          {...fade}
          ref={list}
          style={{ ...fade.style, maxHeight: room }}
          className="relative flex max-h-[calc(100dvh-48px)] flex-col gap-4 overflow-y-auto overscroll-contain break-words px-8 scrollbar-inset-8 py-8"
        >
          {heading && <div className="shrink-0 px-8 text-c3 uppercase text-tertiary">{heading}</div>}
          <ul className="flex shrink-0 flex-col">
            {items.map((i) => (
              <li key={i.id}>
                <AriaLink
                  href={`#${i.id}`}
                  isDisabled={i.isDisabled}
                  aria-current={i.id === active ? 'location' : undefined}
                  onPress={() => go(i.id)}
                  onClick={(e) => e.preventDefault()}
                  className={`block cursor-pointer rounded-(--shape-floating-toc-item-container) py-4 pr-8 text-p3 outline-none transition-[background-color,color,box-shadow] duration-(--duration-fast) ease-standard motion-reduce:transition-none data-focus-visible:focus-ring data-disabled:cursor-default data-disabled:text-disabled ${indent[i.level ?? 1]} ${
                    i.id === active ? 'text-accent' : (i.level ?? 1) === 1 ? 'text-primary' : 'text-secondary'
                  } not-data-disabled:data-hovered:state-hover not-data-disabled:data-pressed:state-pressed`}
                >
                  {i.label}
                </AriaLink>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </div>
  );
}
