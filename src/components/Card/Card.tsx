import type { HTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-aria-components';
import { cx } from '../../utils/cx';

export type CardVariant = 'outline' | 'filled' | 'elevated';
export type CardOrientation = 'vertical' | 'horizontal';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  variant?: CardVariant;
  /** Figma "Layout": where the media sits. */
  orientation?: CardOrientation;
  /** Figma "State": hover and pressed layers. Put the link on `Card.Header` (`href` or `onPress`): it covers the whole card. */
  isPressable?: boolean;
  /** Figma "selected": brand border and tint, for a card chosen in a set. */
  isSelected?: boolean;
}

const variants: Record<CardVariant, string> = {
  outline: 'border border-secondary bg-primary',
  filled: 'border border-transparent bg-secondary',
  elevated: 'border border-transparent bg-primary shadow-1',
};

/** A container for one item: media, a title, content and actions. An `<article>` with a heading inside. */
export function Card({
  variant = 'outline',
  orientation = 'vertical',
  isPressable,
  isSelected,
  className = '',
  ...props
}: CardProps) {
  return (
    <article
      data-surface={variant === 'filled' ? 'secondary' : 'primary'}
      {...props}
      data-selected={isSelected || undefined}
      data-orientation={orientation}
      className={cx(
        'group/card relative flex overflow-hidden rounded-(--shape-card-container) text-primary',
        'transition-[background-color,border-color,box-shadow,scale] duration-(--duration-fast) ease-standard motion-reduce:transition-none',
        orientation === 'vertical' ? 'flex-col' : 'flex-row',
        variants[variant],
        isPressable
          ? 'hover:state-hover active:state-pressed active:scale-[0.99] motion-reduce:active:scale-100 has-focus-visible:focus-ring'
          : '',
        isSelected ? 'border-accent bg-accent-subtle forced-mark' : '',
        className,
      )}
    />
  );
}

/**
 * Figma "Media": inset 8 px from the card's edges (top and sides; top, bottom and start in a horizontal card), rounded on all
 * corners, concentric with the card. Size it with `className` (a width for horizontal cards); an Image inside should use `radius="0"`.
 */
Card.Media = function CardMedia({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...props}
      className={`m-8 shrink-0 overflow-hidden rounded-[max(0px,calc(var(--shape-card-container)-8px))] group-data-[orientation=vertical]/card:mb-0 group-data-[orientation=horizontal]/card:me-0 [&_img]:size-full [&_img]:object-cover ${className}`}
    />
  );
};

/** The padded column that holds Header, content and Footer. */
Card.Body = function CardBody({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={`flex min-w-0 flex-1 flex-col gap-8 p-16 ${className}`} />;
};

export interface CardHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  /** Makes the title a link whose hit area covers the whole card. */
  href?: string;
  onPress?: () => void;
}

Card.Header = function CardHeader({ title, description, href, onPress, className = '', ...props }: CardHeaderProps) {
  const linked = href !== undefined || onPress;
  return (
    <div {...props} className={`flex flex-col gap-4 break-words ${className}`}>
      <h3 className="text-p1 font-medium">
        {linked ? (
          <Link
            href={href}
            onPress={onPress}
            className="cursor-pointer outline-none after:absolute after:inset-0 data-focus-visible:after:rounded-(--shape-card-container)"
          >
            {title}
          </Link>
        ) : (
          title
        )}
      </h3>
      {description && <p className="text-p2 text-secondary">{description}</p>}
    </div>
  );
};

/** Actions, end-aligned. Buttons sit above the card link so they stay separate focus stops. */
Card.Footer = function CardFooter({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={`relative mt-auto flex flex-wrap justify-end gap-8 pt-8 ${className}`} />;
};
