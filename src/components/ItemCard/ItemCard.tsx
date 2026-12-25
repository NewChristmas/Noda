import { createContext, use, Children, type HTMLAttributes, type ReactNode } from 'react';
import { Button, Link } from 'react-aria-components';
import { cx } from '../../utils/cx';

export type ItemCardVariant = 'default' | 'secondary' | 'tertiary' | 'outline' | 'transparent';
export type ItemCardGroupLayout = 'list' | 'grid';

const surfaces: Record<ItemCardVariant, string> = {
  default: 'border border-secondary bg-primary',
  secondary: 'border border-transparent bg-secondary',
  tertiary: 'border border-transparent bg-tertiary',
  outline: 'border border-primary',
  transparent: 'border border-transparent',
};

/** What the content lies on, for `data-surface`. */
const under = (variant: ItemCardVariant) =>
  variant === 'default' ? 'primary' : variant === 'secondary' || variant === 'tertiary' ? variant : undefined;

// Inside a group the cards take the group's variant (grid) or go transparent on the group's surface (list).
const GroupVariant = createContext<ItemCardVariant | undefined>(undefined);

export interface ItemCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  variant?: ItemCardVariant;
  title: ReactNode;
  description?: ReactNode;
  /** Any icon: it sits in a 40 px box. */
  icon?: ReactNode;
  /** Figma "Trailing · Slot": a value, chevron, Switch or Button. Interactive content stays its own focus stop. */
  endContent?: ReactNode;
  /** Figma "State": the whole card is a button (`onPress`) or, with `href`, a link. */
  isPressable?: boolean;
  isDisabled?: boolean;
  href?: string;
  onPress?: () => void;
}

/** A row-shaped card: icon, title, description and a trailing slot. */
export function ItemCard({
  variant,
  title,
  description,
  icon,
  endContent,
  isPressable,
  isDisabled,
  href,
  onPress,
  className = '',
  ...props
}: ItemCardProps) {
  const v = variant ?? use(GroupVariant) ?? 'default';
  const main = (
    <>
      {icon && (
        <span
          aria-hidden
          className={`flex size-40 shrink-0 items-center justify-center rounded-(--shape-item-card-icon-box) text-icon-primary [&_svg]:size-20 bg-fill-secondary`}
        >
          {icon}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col text-left break-words">
        <span className="text-p2 font-medium text-primary">{title}</span>
        {description && <span className="text-c2 text-secondary">{description}</span>}
      </span>
    </>
  );
  // The press target covers the whole card (::after); the trailing slot sits above it as its own focus stop.
  const press =
    'flex min-w-0 flex-[1_1_160px] cursor-default items-center gap-12 rounded-[inherit] outline-none after:absolute after:inset-0 after:rounded-[inherit] data-focus-visible:after:focus-ring';
  return (
    <div
      {...props}
      data-surface={under(v)}
      className={cx(
        'relative flex flex-wrap items-center gap-x-12 gap-y-8 rounded-(--shape-item-card-container) px-16 py-12 transition-[background-color,border-color,scale] duration-(--duration-fast) ease-standard motion-reduce:transition-none',
        surfaces[v],
        isPressable && !isDisabled
          ? 'hover:state-hover active:state-pressed active:scale-[0.99] motion-reduce:active:scale-100'
          : '',
        isDisabled ? 'opacity-50' : '',
        className,
      )}
    >
      {isPressable ? (
        href !== undefined ? (
          <Link href={href} isDisabled={isDisabled} className={press}>
            {main}
          </Link>
        ) : (
          <Button onPress={onPress} isDisabled={isDisabled} className={press}>
            {main}
          </Button>
        )
      ) : (
        <div className="flex min-w-0 flex-[1_1_160px] items-center gap-12">{main}</div>
      )}
      {/* When it leaves the text too little room, it drops below. */}
      {endContent && (
        <div className="relative ms-auto flex max-w-full shrink-0 items-center gap-4 text-end text-p2 text-secondary [&_svg]:size-16">
          {endContent}
        </div>
      )}
    </div>
  );
}

export interface ItemCardGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Figma "Group Variant". In `grid` layout every card gets it; in `list` it is the shared surface. */
  variant?: ItemCardVariant;
  /** Figma "Group Layout". */
  layout?: ItemCardGroupLayout;
}

/** Item Cards inside one surface with dividers (`list`), or as separate cards (`grid`). Children: `ItemCard`. */
export function ItemCardGroup({
  variant = 'default',
  layout = 'list',
  className = '',
  children,
  ...props
}: ItemCardGroupProps) {
  const list = layout === 'list';
  return (
    <GroupVariant value={list ? 'transparent' : variant}>
      <div
        role="list"
        {...props}
        data-surface={list ? under(variant) : undefined}
        className={cx(
          list
            ? `flex flex-col rounded-(--shape-item-card-group-container) [&>*>*]:rounded-none [&>:first-child>*]:rounded-t-(--shape-item-card-group-container) [&>:last-child>*]:rounded-b-(--shape-item-card-group-container) [&>*+*]:border-t [&>*+*]:border-secondary ${surfaces[variant]}`
            : 'grid grid-cols-2 gap-8',
          className,
        )}
      >
        {Children.map(children, (c) => (
          <div role="listitem">{c}</div>
        ))}
      </div>
    </GroupVariant>
  );
}
