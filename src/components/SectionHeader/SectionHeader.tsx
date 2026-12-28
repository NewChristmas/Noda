import { useId, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';

export interface SectionHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  /** One line about the section, under the title. */
  description?: ReactNode;
  /** At the end: a small Button, an Icon Button or a Link such as "See all". */
  actions?: ReactNode;
  /** Level of the heading, so the page keeps its order: 2 under the page title, 3 inside another section. */
  titleLevel?: 2 | 3 | 4;
  /** `id` of the heading, for `aria-labelledby` on your own region. */
  titleId?: string;
  /** A line under the header. */
  showDivider?: boolean;
}

/** The title of a part of the page, with a description and an action. */
export function SectionHeader({
  title,
  description,
  actions,
  titleLevel = 2,
  titleId,
  showDivider,
  className,
  ...props
}: SectionHeaderProps) {
  const Title = `h${titleLevel}` as const;
  return (
    <div
      {...props}
      className={cx(
        'flex flex-wrap items-start gap-x-16 gap-y-8 text-primary',
        showDivider && 'border-b border-secondary pb-12',
        className,
      )}
    >
      <div className="min-w-0 flex-[1_1_160px] break-words">
        {/* The first line is as tall as a small button (32 px), so the actions line up with it. */}
        <Title id={titleId} className="m-0 py-4 font-heading text-h5">
          {title}
        </Title>
        {description && <p className="m-0 text-p2 text-secondary">{description}</p>}
      </div>
      {actions && <div className="flex min-h-32 max-w-full flex-wrap items-center gap-8 text-p2">{actions}</div>}
    </div>
  );
}

export type SectionVariant = 'outline' | 'filled' | 'island';

export interface SectionProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** `outline` and `filled` for a page on bg/primary, `island` (no border) for a page on bg/secondary, as on phones. */
  variant?: SectionVariant;
  /** Also names the region. Without a title there is no header: pass `aria-label`. */
  title?: ReactNode;
  description?: ReactNode;
  /** At the end of the header: a small Button, an Icon Button or a Link such as "See all". */
  actions?: ReactNode;
  /** Level of the heading: 2 under the page title, 3 inside another section. */
  titleLevel?: 2 | 3 | 4;
  /** Content from edge to edge, for a List or a Table that has its own padding. */
  isFlush?: boolean;
  /** Under a line at the bottom, end-aligned: "Cancel" and "Save", or one full-width ghost Button that opens the whole list. */
  footer?: ReactNode;
}

const variants: Record<SectionVariant, string> = {
  outline: 'border border-secondary bg-primary',
  filled: 'bg-secondary forced-edge',
  island: 'bg-primary forced-edge',
};

/** A part of the page on its own surface, with a Section Header on top. A region named by its title. */
export function Section({
  variant = 'outline',
  title,
  description,
  actions,
  titleLevel,
  isFlush,
  footer,
  children,
  className,
  ...props
}: SectionProps) {
  const id = useId();
  return (
    <section
      aria-labelledby={title ? id : undefined}
      data-surface={variant === 'filled' ? 'secondary' : 'primary'}
      {...props}
      className={cx(
        'relative w-full rounded-(--shape-card-container) text-primary',
        // Rows that reach the edges must not cover the rounded corners.
        isFlush && 'overflow-hidden',
        variants[variant],
        className,
      )}
    >
      {title && (
        <SectionHeader
          title={title}
          description={description}
          actions={actions}
          titleLevel={titleLevel}
          titleId={id}
          className="px-16 pt-12"
        />
      )}
      <div className={isFlush ? cx('pt-4', !footer && 'pb-8') : cx('px-16 pb-16', title ? 'pt-8' : 'pt-16')}>
        {children}
      </div>
      {footer && (
        <div className="flex flex-wrap items-center justify-end gap-8 border-t border-secondary px-16 py-12 text-p2">
          {footer}
        </div>
      )}
    </section>
  );
}
