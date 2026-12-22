import {
  Children,
  createContext,
  useContext,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from 'react';
import {
  Button as AriaButton,
  Disclosure,
  DisclosureGroup,
  DisclosurePanel,
  Heading,
  type DisclosureGroupProps,
  type DisclosureProps,
  type Key,
} from 'react-aria-components';
import { CaretDown } from 'lucevias';
import { spring } from 'motion/react';

export type AccordionVariant = 'plain' | 'card' | 'bordered';
export type AccordionSize = 'sm' | 'md';

// Bouncy spring (stiffness 450, damping 30, ~4% overshoot) sampled into a CSS linear() easing. Panel height, gaps and corner radii
// share it, so they stay in sync and RAC can still wait for the transition before it hides a collapsed panel (a11y).
const spr = spring({ keyframes: [0, 1], stiffness: 450, damping: 30 });
export const SPRING = `linear(${Array.from({ length: 21 }, (_, i) => spr.next(i * 20).value.toFixed(3)).join(',')})`;
const motion =
  'transition-[height,margin,border-radius,transform] duration-[400ms] ease-(--accordion-spring) motion-reduce:transition-none';

const rootVariants: Record<AccordionVariant, string> = {
  plain: '',
  card: 'gap-8',
  bordered: 'rounded-(--shape-accordion-container) border border-secondary bg-primary',
};

const itemVariants: Record<AccordionVariant, string> = {
  plain: 'border-b border-secondary',
  bordered: 'border-b border-secondary last:border-b-0',
  card: 'rounded-(--shape-accordion-item-container) border border-secondary bg-primary',
};

const headerVariants: Record<AccordionVariant, string> = {
  plain: 'rounded-(--shape-accordion-item-header-plain)',
  // Inset hover: the heading (4px pad) sits inside the container radius, so the header gets the nested radius.
  bordered: 'nested-radius',
  // Follows the item's corners (they change in grouped mode), so the hover layer and focus ring never poke out.
  card: 'rounded-[inherit] group-data-expanded:rounded-b-none',
};

const sizes: Record<AccordionSize, { header: string; title: string; panel: string; icon: string }> = {
  md: { header: 'p-16', title: 'text-p1', panel: 'px-16 pb-16', icon: '[&_svg]:size-20' },
  sm: { header: 'p-12', title: 'text-p2', panel: 'px-12 pb-12', icon: '[&_svg]:size-16' },
};

// Per-item context: variant and size from the root, plus the grouped corner radii for this item.
interface ItemContext {
  variant: AccordionVariant;
  size: AccordionSize;
  radius?: { top: boolean; bottom: boolean };
}
const ItemCtx = createContext<ItemContext>({ variant: 'plain', size: 'md' });

export interface AccordionProps
  extends Omit<DisclosureGroupProps, 'children' | 'className' | 'expandedKeys' | 'defaultExpandedKeys'> {
  variant?: AccordionVariant;
  size?: AccordionSize;
  /** card only: items touch, and an open item detaches from its neighbours (gap opens, corners round off). */
  grouped?: boolean;
  expandedKeys?: Iterable<Key>;
  defaultExpandedKeys?: Iterable<Key>;
  children?: ReactNode;
  className?: string;
}

export function Accordion({
  variant = 'plain',
  size = 'md',
  grouped = false,
  expandedKeys,
  defaultExpandedKeys,
  onExpandedChange,
  children,
  className,
  ...props
}: AccordionProps) {
  const [inner, setInner] = useState<Set<Key>>(() => new Set(defaultExpandedKeys));
  const open = new Set(expandedKeys ?? inner);
  const items = grouped && variant === 'card' ? (Children.toArray(children) as ReactElement<{ id: Key }>[]) : null;
  const isOpen = (i: number) => !!items?.[i] && open.has(items[i].props.id);
  return (
    <DisclosureGroup
      {...props}
      expandedKeys={open}
      onExpandedChange={(k) => {
        setInner(k);
        onExpandedChange?.(k);
      }}
      style={{ '--accordion-spring': SPRING } as CSSProperties}
      className={`flex flex-col ${items ? 'gap-2' : ''} ${rootVariants[variant]} ${className ?? ''}`}
    >
      {items ? (
        items.map((item, i) => (
          <ItemCtx.Provider
            key={item.key}
            value={{
              variant,
              size,
              radius: {
                top: i === 0 || isOpen(i) || isOpen(i - 1),
                bottom: i === items.length - 1 || isOpen(i) || isOpen(i + 1),
              },
            }}
          >
            {item}
          </ItemCtx.Provider>
        ))
      ) : (
        <ItemCtx.Provider value={{ variant, size }}>{children}</ItemCtx.Provider>
      )}
    </DisclosureGroup>
  );
}

export interface AccordionItemProps extends Omit<DisclosureProps, 'children' | 'className' | 'id'> {
  id: Key;
  title: ReactNode;
  /** Figma "Subtitle" boolean: shown when provided. */
  subtitle?: ReactNode;
  /** Figma "Start icon": shown when provided. */
  startContent?: ReactNode;
  /** Overrides the size inherited from Accordion. */
  size?: AccordionSize;
  /** Heading level of the header (the button sits inside it). */
  level?: number;
  children?: ReactNode;
  className?: string;
}

export function AccordionItem({
  id,
  level = 3,
  title,
  subtitle,
  startContent,
  size: ownSize,
  children,
  className,
  ...props
}: AccordionItemProps) {
  const { variant, size, radius } = useContext(ItemCtx);
  const s = sizes[ownSize ?? size];
  const r = 'var(--shape-accordion-item-container)';
  const small = 'var(--radius-4)';
  return (
    <Disclosure
      {...props}
      id={id}
      style={
        radius && {
          borderRadius: `${radius.top ? r : small} ${radius.top ? r : small} ${radius.bottom ? r : small} ${radius.bottom ? r : small}`,
        }
      }
      className={`group ${motion} ${radius ? 'data-expanded:my-6' : ''} ${itemVariants[variant]} ${className ?? ''}`}
    >
      <Heading
        level={level}
        className={`rounded-[inherit] ${variant === 'bordered' ? 'p-4' : ''}`}
        style={
          variant === 'bordered'
            ? ({ '--radius-outer': 'var(--shape-accordion-container)', '--pad': '4px' } as CSSProperties)
            : undefined
        }
      >
        <AriaButton
          slot="trigger"
          className={`flex w-full cursor-default items-center gap-12 text-left text-primary outline-none transition-[background-color,box-shadow] duration-(--duration-fast) ease-standard data-hovered:state-hover data-pressed:state-pressed data-focus-visible:focus-ring data-disabled:text-disabled ${headerVariants[variant]} ${s.header} ${s.icon}`}
        >
          {startContent}
          <span className="min-w-0 flex-1 break-words">
            <span className={`block font-medium ${s.title}`}>{title}</span>
            {subtitle && (
              <span className="block text-p3 text-secondary group-data-disabled:text-disabled">{subtitle}</span>
            )}
          </span>
          <CaretDown
            aria-hidden
            className={`shrink-0 text-icon-primary group-data-disabled:text-icon-disabled group-data-expanded:rotate-180 ${motion}`}
          />
        </AriaButton>
      </Heading>
      <DisclosurePanel role="region" className={`h-(--disclosure-panel-height) overflow-hidden ${motion}`}>
        <div className={`text-p2 break-words text-secondary ${s.panel}`}>{children}</div>
      </DisclosurePanel>
    </Disclosure>
  );
}
