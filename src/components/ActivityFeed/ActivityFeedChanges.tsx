import type { ReactNode } from 'react';
import { ArrowRight } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { cx } from '../../utils/cx';

export interface ActivityFeedChange {
  /** What has changed: “Due date”. Leave it out when the sentence already says it. */
  label?: ReactNode;
  /** The value before. Without it the change says “Empty”: the value was added. */
  before?: ReactNode;
  /** The value after. Without it the change says “Empty”: the value was removed. */
  after?: ReactNode;
}

const isEmpty = (value: ReactNode) => value === undefined || value === null || value === '';

/** “Before → after”, a line for each change. The value that no longer holds is crossed out. */
export function ActivityFeedChanges({
  changes,
  isUndone,
  className,
}: {
  changes: readonly ActivityFeedChange[];
  isUndone: boolean;
  className?: string;
}) {
  const t = useMessages();
  const value = (content: ReactNode, holds: boolean) => (
    <span
      className={cx(
        'min-w-0 wrap-break-word',
        holds && !isEmpty(content) ? 'font-medium text-primary' : 'text-secondary',
        !holds && !isEmpty(content) && 'line-through',
      )}
    >
      {isEmpty(content) ? t('activityFeed.empty') : content}
    </span>
  );
  return (
    <ul
      aria-label={t('activityFeed.changes')}
      className={cx(
        'm-0 mt-4 grid list-none grid-cols-[fit-content(40%)_minmax(0,1fr)] gap-x-12 gap-y-4 p-0',
        className,
      )}
    >
      {changes.map(({ label, before, after }, i) => (
        <li key={i} className="col-span-2 grid grid-cols-subgrid">
          {label && <span className="min-w-0 wrap-break-word text-secondary">{label}</span>}
          <span className={cx('flex min-w-0 flex-wrap gap-x-8', !label && 'col-span-2')}>
            <span className="sr-only">{t('activityFeed.before')}</span>
            {value(before, isUndone)}
            <span className="flex max-w-full min-w-0 gap-8">
              <span aria-hidden className="flex h-[1lh] shrink-0 items-center text-icon-secondary [&_svg]:size-16">
                <ArrowRight />
              </span>
              <span className="sr-only">{t('activityFeed.after')}</span>
              {value(after, !isUndone)}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}
