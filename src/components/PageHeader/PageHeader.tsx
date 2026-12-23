import type { HTMLAttributes, ReactNode } from 'react';
import { CaretLeft } from 'lucevias';
import { IconButton } from '../IconButton/IconButton';
import { useMessages } from '../LocaleProvider/useMessages';
import { cx } from '../../utils/cx';

export type PageHeaderSize = 'md' | 'lg';

export interface PageHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** `md` for app screens, `lg` for a page with a lot of room, such as a dashboard. */
  size?: PageHeaderSize;
  /** The name of the page: its only `h1`. */
  title: ReactNode;
  /** One line about the page, under the title. */
  description?: ReactNode;
  /** `Breadcrumbs` above the title, for a page two or more levels deep. */
  breadcrumbs?: ReactNode;
  /** Shows the back button and runs when it is pressed. */
  onBack?: () => void;
  /** Accessible name of the back button; defaults to "Back". Say where it leads: "Back to accounts". */
  backLabel?: string;
  /** Before the title: an Avatar or an icon of the thing the page is about. */
  startContent?: ReactNode;
  /** Buttons at the end, the main one last. They move under the title when there is no room. */
  actions?: ReactNode;
  /** Below the title: Tabs, a Filter Bar or a Search Field. */
  children?: ReactNode;
}

// The first line of the title is as tall as a button (40 px), so the back button and the actions line up with it.
const titles: Record<PageHeaderSize, string> = {
  md: 'py-6 text-h3',
  lg: 'py-2 text-h2',
};

/** The top of a page: where you are, a way back and the actions for the whole page. */
export function PageHeader({
  size = 'md',
  title,
  description,
  breadcrumbs,
  onBack,
  backLabel,
  startContent,
  actions,
  children,
  className,
  ...props
}: PageHeaderProps) {
  const t = useMessages();
  return (
    <div {...props} className={cx('flex w-full flex-col gap-16 text-primary', className)}>
      <div className="flex flex-col gap-4">
        {breadcrumbs}
        <div className="flex flex-wrap items-start gap-x-16 gap-y-12">
          <div className="flex min-w-0 flex-[1_1_200px] items-start gap-8">
            {onBack && (
              <IconButton
                variant="ghost"
                icon={<CaretLeft aria-hidden />}
                aria-label={backLabel ?? t('pageHeader.back')}
                onPress={onBack}
                // The arrow, not the invisible edge of the button, lines up with the content below.
                className="-ms-12"
              />
            )}
            {startContent && <div className="me-4 flex min-h-40 shrink-0 items-center">{startContent}</div>}
            <div className="min-w-0 flex-1 break-words">
              <h1 className={cx('m-0 font-heading outline-none', titles[size])}>{title}</h1>
              {description && <p className="m-0 text-p2 text-secondary">{description}</p>}
            </div>
          </div>
          {actions && <div className="flex min-h-40 max-w-full flex-wrap items-center gap-8">{actions}</div>}
        </div>
      </div>
      {children}
    </div>
  );
}
