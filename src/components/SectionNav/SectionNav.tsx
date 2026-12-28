import { useMessages } from '../LocaleProvider/useMessages';
import { useEffect, useId, useState } from 'react';
import { LayoutGroup, MotionConfig, motion } from 'motion/react';

export interface SectionNavItem {
  /** `id` of the section element on the page. */
  id: string;
  label: string;
}

export interface SectionNavProps {
  items: SectionNavItem[];
  /** Controlled active section. By default it follows the scroll. */
  activeId?: string;
  onActiveChange?: (id: string) => void;
  /** Scroll root for sections inside a scrolling panel. Default: the page. */
  root?: HTMLElement | null;
  /** Accessible name of the `<nav>`. Default "On this page". */
  'aria-label'?: string;
  /** Place it with `className`, for example `sticky top-24`. */
  className?: string;
}

/**
 * An in-page table of contents for long pages (terms, docs, settings). The current section is highlighted and the
 * marker slides to it as the reader scrolls; a click scrolls smoothly to the section and moves focus there.
 */
export function SectionNav({
  items,
  activeId,
  onActiveChange,
  root,
  'aria-label': labelProp,
  className,
}: SectionNavProps) {
  const t = useMessages();
  const label = labelProp ?? t('sectionNav.label');
  const [seen, setSeen] = useState(items[0]?.id);
  const active = activeId ?? seen;
  const group = useId();

  const ids = items.map((i) => i.id).join();
  // biome-ignore lint/correctness/useExhaustiveDependencies: `ids` stands for `items`.
  useEffect(() => {
    const visible = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.set(e.target.id, e.boundingClientRect.top);
          else visible.delete(e.target.id);
        }
        // The first section (in page order) that crosses the upper 40 % of the viewport is current.
        const first = items.find((i) => visible.has(i.id));
        if (first) {
          setSeen(first.id);
          onActiveChange?.(first.id);
        }
      },
      { root, rootMargin: '0px 0px -60% 0px' },
    );
    for (const i of items) {
      const el = document.getElementById(i.id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [ids, root]);

  const go = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    });
    if (!el.hasAttribute('tabindex')) el.tabIndex = -1;
    el.focus({ preventScroll: true });
    setSeen(id);
    onActiveChange?.(id);
  };

  return (
    <MotionConfig reducedMotion="user">
      <nav aria-label={label} className={className}>
        <LayoutGroup id={group}>
          <ul className="flex flex-col border-l border-secondary">
            {items.map((item) => {
              const current = item.id === active;
              return (
                <li key={item.id} className="relative">
                  {current && (
                    <motion.span
                      layoutId="marker"
                      aria-hidden
                      transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }}
                      className="absolute top-4 bottom-4 -left-px w-2 rounded-full bg-(--text-color-primary) forced-colors:bg-[Highlight]"
                    />
                  )}
                  <a
                    href={`#${item.id}`}
                    aria-current={current ? 'location' : undefined}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                      e.preventDefault();
                      go(item.id);
                    }}
                    className={`block rounded-4 py-6 pr-8 pl-16 text-p3 outline-none transition-[color,translate] duration-(--duration-medium) ease-standard motion-reduce:transition-none focus-visible:focus-ring ${
                      current ? 'translate-x-2 text-primary' : 'text-tertiary hover:text-secondary'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </LayoutGroup>
      </nav>
    </MotionConfig>
  );
}
