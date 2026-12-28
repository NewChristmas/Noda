import { useId, type HTMLAttributes, type ReactNode } from 'react';

export type WidgetVariant = 'secondary' | 'outline';

export interface WidgetProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Figma "Variant": `secondary` is a bg/secondary shell, `outline` a bordered one. */
  variant?: WidgetVariant;
  /** Figma "Title". */
  title: ReactNode;
  /** Figma "Subtitle": the period or unit, not part of the title. */
  description?: ReactNode;
  /** Figma "Trend": a TrendChip. One per header. */
  trend?: ReactNode;
  /** Figma "Slot": a chart, KPI, table or list, placed in `Widget.Content`. */
  children?: ReactNode;
}

/** Header with the title, description and trend. Normally rendered by `Widget`; use it alone to build a custom tile. */
function WidgetHeader({
  title,
  description,
  trend,
  titleId,
  ...props
}: Omit<WidgetProps, 'variant' | 'children'> & { titleId?: string }) {
  return (
    <div {...props} className="flex flex-wrap items-start justify-between gap-x-12 gap-y-4 px-16 py-12">
      <div className="flex min-w-0 flex-[1_1_120px] flex-col break-words">
        <h3 id={titleId} className="text-p2 font-medium text-primary">
          {title}
        </h3>
        {description && <p className="text-p3 text-secondary">{description}</p>}
      </div>
      {trend}
    </div>
  );
}

function WidgetContent({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...props} className={`flex flex-col gap-12 rounded-(--shape-widget-slot) bg-primary p-16 ${className}`} />
  );
}

/** A dashboard tile: header with title and trend, content in the slot. A region named by its title. */
export function Widget({
  variant = 'secondary',
  title,
  description,
  trend,
  children,
  className = '',
  ...props
}: WidgetProps) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      {...props}
      data-surface={variant === 'secondary' ? 'secondary' : undefined}
      className={`flex w-480 max-w-full flex-col rounded-(--shape-widget-container) p-4 ${variant === 'secondary' ? 'bg-secondary forced-edge' : 'border border-secondary'} ${className}`}
    >
      <WidgetHeader title={title} description={description} trend={trend} titleId={id} />
      <WidgetContent>{children}</WidgetContent>
    </section>
  );
}
Widget.Header = WidgetHeader;
Widget.Content = WidgetContent;
