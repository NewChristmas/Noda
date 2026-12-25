import { useId, type ReactNode } from 'react';
import { Button, Link, composeRenderProps } from 'react-aria-components';
import { cx } from '../../utils/cx';

export type ListItemLines = 1 | 2 | 3;
export type ListVariant = 'plain' | 'inset';

export interface ListItemProps {
  /** Figma "Lines": row height, 1 · 56, 2 · 72, 3 · 88. One line shows the title only; the description clamps to `lines - 1` lines. */
  lines?: ListItemLines;
  /** Figma "State = selected". */
  isSelected?: boolean;
  /** Figma "State = disabled". */
  isDisabled?: boolean;
  /** Figma "Title". */
  title: ReactNode;
  /** Figma "Subtitle". */
  description?: ReactNode;
  /** Figma "Meta": amount or time, at the end. */
  endContent?: ReactNode;
  /** Figma "Leading": avatar, icon, checkbox, switch… Hidden from assistive tech when it is an icon. */
  startContent?: ReactNode;
  /** Figma "Divider": a line under the row, inset past the leading slot. Hide it on the last row. */
  showDivider?: boolean;
  /** Makes the row a link. */
  href?: string;
  /** Makes the row a button. Without `href` and `onPress` the row is static. */
  onPress?: () => void;
  className?: string;
}

const heights: Record<ListItemLines, string> = { 1: 'min-h-56', 2: 'min-h-72', 3: 'min-h-88' };

/** One row of a list: leading, title, subtitle, meta. Put it inside `List` (or any `<ul>`). */
export function ListItem({
  lines = 2,
  isSelected,
  isDisabled,
  title,
  description,
  endContent,
  startContent,
  showDivider,
  href,
  onPress,
  className = '',
}: ListItemProps) {
  const body = (
    <>
      {startContent && (
        <span className={`flex shrink-0 items-center ${isDisabled ? 'text-icon-disabled' : ''}`}>{startContent}</span>
      )}
      {/* When the meta leaves the title less than 120 px, it drops below the text. */}
      <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-16">
        <span className="flex min-w-0 flex-[1_1_120px] flex-col">
          <span className={`truncate text-p1 ${isDisabled ? 'text-disabled' : 'text-primary'}`}>{title}</span>
          {description && lines > 1 && (
            <span
              className={`text-p2 ${isDisabled ? 'text-disabled' : 'text-secondary'} ${lines === 3 ? 'line-clamp-2' : 'truncate'}`}
            >
              {description}
            </span>
          )}
        </span>
        {endContent && (
          <span className={`max-w-full shrink-0 text-p2 font-medium ${isDisabled ? 'text-disabled' : 'text-primary'}`}>
            {endContent}
          </span>
        )}
      </span>
    </>
  );
  const base = `relative flex w-full items-center gap-16 px-16 py-8 text-start outline-none ${heights[lines]}`;
  const surface = isSelected ? 'bg-accent-subtle' : 'bg-primary';
  const interactive = composeRenderProps(className, (cn) =>
    cx(
      base,
      surface,
      'cursor-default transition-colors duration-(--duration-fast) ease-standard motion-reduce:transition-none',
      'data-focus-visible:shadow-[inset_0_0_0_2px_var(--border-color-focus)] data-disabled:cursor-not-allowed',
      isDisabled ? '' : 'data-hovered:state-hover data-pressed:state-pressed',
      cn,
    ),
  );
  const aria = { 'aria-current': isSelected ? ('true' as const) : undefined };
  return (
    <li className="relative">
      {href ? (
        <Link href={href} isDisabled={isDisabled} className={interactive} {...aria}>
          {body}
        </Link>
      ) : onPress ? (
        <Button onPress={onPress} isDisabled={isDisabled} className={interactive} {...aria}>
          {body}
        </Button>
      ) : (
        <div className={`${base} ${surface} ${className}`} {...aria}>
          {body}
        </div>
      )}
      {showDivider && !isSelected && (
        <span
          aria-hidden
          className={`pointer-events-none absolute right-0 bottom-0 h-px bg-(--border-color-secondary) ${startContent ? 'left-72' : 'left-16'}`}
        />
      )}
    </li>
  );
}

export interface ListProps {
  /** Figma "Variant": `inset` puts a rounded group on a tinted page. */
  variant?: ListVariant;
  /** Figma "Header": small heading above the rows. */
  header?: ReactNode;
  /** `ListItem`s. */
  children?: ReactNode;
  /** Name of the list when there is no header. */
  'aria-label'?: string;
  className?: string;
}

/** A group of list items with an optional header. */
export function List({ variant = 'plain', header, children, 'aria-label': label, className = '' }: ListProps) {
  const uid = useId();
  const id = header ? uid : undefined;
  return (
    <div
      data-surface={variant === 'inset' ? 'secondary' : undefined}
      className={`${variant === 'inset' ? 'bg-secondary p-16' : ''} ${className}`}
    >
      {header && (
        <h3 id={id} className="px-16 pb-8 text-p2 font-medium text-secondary">
          {header}
        </h3>
      )}
      <ul
        aria-labelledby={id}
        aria-label={id ? undefined : label}
        className={`overflow-hidden ${variant === 'inset' ? 'rounded-(--shape-list-group)' : ''}`}
      >
        {children}
      </ul>
    </div>
  );
}
