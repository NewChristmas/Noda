import { createContext, useContext, useEffect, useId, type ReactNode } from 'react';
import { MotionConfig, motion } from 'motion/react';
import {
  Tab as AriaTab,
  TabList as AriaTabList,
  TabPanel as AriaTabPanel,
  Tabs as AriaTabs,
  composeRenderProps,
  type TabListProps as AriaTabListProps,
  type TabPanelProps as AriaTabPanelProps,
  type TabProps as AriaTabProps,
  type TabsProps as AriaTabsProps,
} from 'react-aria-components';
import { cx } from '../../utils/cx';
import { useEdgeFade } from '../../utils/useEdgeFade';

export type TabsVariant = 'underline' | 'pill' | 'segmented';
export type TabsSize = 'sm' | 'md' | 'lg';

export interface TabsProps extends AriaTabsProps {
  variant?: TabsVariant;
  size?: TabsSize;
}

export interface TabProps extends Omit<AriaTabProps, 'children'> {
  /** Figma "Label". Falls back to `children`. */
  title?: ReactNode;
  /** Figma "Icon". */
  icon?: ReactNode;
  /** Figma "Count": a notification number. Include it in the accessible name too if it matters. */
  count?: ReactNode;
  children?: ReactNode;
}

const Ctx = createContext<{ variant: TabsVariant; size: TabsSize; id: string }>({
  variant: 'underline',
  size: 'md',
  id: '',
});

const list: Record<TabsVariant, string> = {
  underline: 'gap-4 border-b border-secondary',
  pill: 'gap-4 p-4 bg-fill-track rounded-(--shape-tabs-container-pill)',
  segmented: 'gap-4 p-4 bg-fill-track rounded-(--shape-tabs-container-segmented)',
};

const tab: Record<TabsVariant, string> = {
  underline:
    'rounded-(--shape-tab-container-underline) data-hovered:not-data-disabled:text-primary data-focus-visible:focus-ring-inset',
  pill: 'rounded-(--shape-tab-container-pill) data-hovered:not-data-disabled:not-data-selected:bg-state-hover data-focus-visible:focus-ring',
  segmented:
    'rounded-(--shape-tab-container-segmented) data-hovered:not-data-disabled:not-data-selected:bg-state-hover data-focus-visible:focus-ring',
};

const indicator: Record<TabsVariant, string> = {
  underline: 'inset-x-0 bottom-0 h-2 rounded-2 bg-accent',
  pill: 'inset-0 -z-1 rounded-[inherit] bg-primary shadow-1 forced-mark',
  segmented: 'inset-0 -z-1 rounded-[inherit] bg-primary shadow-1 forced-mark',
};

const sizes: Record<TabsSize, string> = {
  sm: 'h-32 px-8 text-p2 font-medium [&_svg]:size-16',
  md: 'h-40 px-12 text-p2 font-medium [&_svg]:size-20',
  lg: 'h-48 px-16 text-p1 font-medium [&_svg]:size-20',
};

export function Tabs({ variant = 'underline', size = 'md', ...props }: TabsProps) {
  const id = useId();
  return (
    <MotionConfig reducedMotion="user">
      <Ctx.Provider value={{ variant, size, id }}>
        <AriaTabs {...props} />
      </Ctx.Provider>
    </MotionConfig>
  );
}

/** A tab pressed while half hidden comes fully into view, together with the start of the next one. */
function reveal(e: MouseEvent) {
  const pressed = (e.target as Element).closest('[role=tab]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  pressed?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
}

export function TabList<T extends object>({ className, style, onScroll, ...props }: AriaTabListProps<T>) {
  const { variant } = useContext(Ctx);
  const { ref, mask, measure } = useEdgeFade<HTMLDivElement>();
  // In the capture phase: React Aria stops the click of a tab from bubbling, and takes no `onClickCapture`.
  useEffect(() => {
    const el = ref.current;
    el?.addEventListener('click', reveal, true);
    return () => el?.removeEventListener('click', reveal, true);
  }, [ref]);
  // The line under underline tabs stays whole: only the tabs fade.
  const fade =
    mask && variant === 'underline' ? `linear-gradient(#000 0 0) bottom / 100% 1px no-repeat, ${mask}` : mask;
  return (
    <AriaTabList
      {...props}
      ref={ref}
      onScroll={(e) => {
        measure();
        onScroll?.(e);
      }}
      style={composeRenderProps(style, (s) => ({ mask: fade, WebkitMask: fade, ...s }))}
      // Long lists scroll horizontally instead of wrapping. The edge that has more fades out; there is no scrollbar.
      className={composeRenderProps(className, (cn) =>
        cx(
          'flex max-w-full scroll-px-40 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
          list[variant],
          cn,
        ),
      )}
    />
  );
}

// An icon is lighter than text and has empty space of its own, so its side gets 4 px less.
const iconPadding: Record<TabsSize, string> = { sm: 'ps-4', md: 'ps-8', lg: 'ps-12' };

export function Tab({ title, icon, count, children, className, ...props }: TabProps) {
  const { variant, size, id } = useContext(Ctx);
  return (
    <AriaTab
      {...props}
      className={composeRenderProps(className, (cn) =>
        cx(
          'relative isolate flex shrink-0 cursor-default items-center justify-center gap-8 whitespace-nowrap outline-none',
          'text-secondary transition-[color,background-color,box-shadow] duration-(--duration-fast) ease-standard motion-reduce:transition-none',
          'data-selected:text-primary data-disabled:text-disabled',
          tab[variant],
          sizes[size],
          icon && (title ?? children) ? iconPadding[size] : '',
          cn,
        ),
      )}
    >
      {({ isSelected, isHovered, isDisabled }) => (
        <>
          {/* Underline tabs: the hover highlight slides from tab to tab instead of blinking on each one.
              It is as wide as the line of the selected tab and 4 px away from its neighbours, like the line below it. */}
          {variant === 'underline' && isHovered && !isDisabled && (
            <motion.span
              layoutId={`tab-hover-${id}`}
              aria-hidden
              transition={{ type: 'spring', bounce: 0, duration: 0.25 }}
              className="absolute inset-x-0 inset-y-4 -z-1 rounded-[min(var(--shape-tab-container-segmented),8px)] bg-state-hover"
            />
          )}
          {/* Shared layout element: motion animates it with transforms only (no width/left), so tabs of different widths do not jank. */}
          {isSelected && (
            <motion.span
              layoutId={`tab-${id}`}
              transition={{ type: 'spring', bounce: 0.1, duration: 0.35 }}
              className={`absolute ${indicator[variant]}`}
            />
          )}
          {icon}
          {title ?? children}
          {count != null && (
            <span
              className={`inline-flex h-16 min-w-16 items-center justify-center rounded-full px-4 text-c2 text-primary ${variant === 'underline' ? 'bg-fill-tertiary' : 'bg-state-selected'}`}
            >
              {count}
            </span>
          )}
        </>
      )}
    </AriaTab>
  );
}

export function TabPanel({ className, ...props }: AriaTabPanelProps) {
  return (
    <AriaTabPanel
      {...props}
      className={composeRenderProps(className, (cn) =>
        cx('mt-16 rounded-8 outline-none data-focus-visible:focus-ring', cn),
      )}
    />
  );
}

Tabs.List = TabList;
Tabs.Tab = Tab;
Tabs.Panel = TabPanel;
