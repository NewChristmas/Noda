import type { ReactNode } from 'react';
import { BottomActionBar } from '../components/BottomActionBar/BottomActionBar';

/** Phone frame for pattern stories (375 × 667). Not part of the library. */
export function Screen({
  header,
  children,
  footer,
  className = '',
}: {
  header?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <div
      data-surface="secondary"
      className={`relative flex h-667 w-375 flex-col overflow-hidden border border-secondary bg-secondary text-primary ${className}`}
    >
      {header && <div className="shrink-0 bg-secondary">{header}</div>}
      <div tabIndex={0} className="flex flex-1 flex-col gap-12 overflow-auto outline-none px-8 pt-8 pb-96">
        {children}
      </div>
      {footer && <BottomActionBar className="absolute! inset-x-0">{footer}</BottomActionBar>}
    </div>
  );
}

/** Card island: title row with an optional end action, then the content flush to the edges. */
export function Island({
  title,
  end,
  children,
  className = '',
}: {
  title?: ReactNode;
  end?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section
      data-surface="primary"
      className={`overflow-hidden rounded-(--shape-card-container) bg-primary ${className}`}
    >
      {title && (
        <div className="flex items-center justify-between gap-12 px-16 pt-16 pb-4">
          <h2 className="font-heading text-h5">{title}</h2>
          {end}
        </div>
      )}
      {children}
    </section>
  );
}
