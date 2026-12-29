import type { HTMLAttributes, ReactNode } from 'react';
import { Check, Copy } from 'lucevias';
import { IconButton } from '../IconButton/IconButton';
import { useMessages } from '../LocaleProvider/useMessages';
import { cx } from '../../utils/cx';
import { useCopy } from '../../utils/useCopy';

export type DescriptionListOrientation = 'horizontal' | 'vertical';
export type DescriptionListAlign = 'start' | 'end';

export interface DescriptionListProps extends HTMLAttributes<HTMLDListElement> {
  /** `horizontal`: the label and the value on one line. `vertical`: the value under the label, for long values. */
  orientation?: DescriptionListOrientation;
  /** Where values sit in a horizontal list: `end` for receipts and narrow panels, `start` for wide pages. */
  align?: DescriptionListAlign;
  /** Lines between the rows. */
  showDividers?: boolean;
  /** `DescriptionList.Item`s. */
  children?: ReactNode;
}

/** Labels with their values: a receipt, payment details, the summary before a confirmation. */
function DescriptionListRoot({
  orientation = 'horizontal',
  align = 'end',
  showDividers,
  className,
  ...props
}: DescriptionListProps) {
  return (
    <dl
      {...props}
      data-orientation={orientation}
      data-align={align}
      data-divided={showDividers || undefined}
      className={cx('group/dl m-0 flex w-full flex-col text-p2', showDividers ? '' : 'gap-12', className)}
    />
  );
}

export interface DescriptionListItemProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  label: ReactNode;
  /** The value: text, a Badge, a Link. */
  children: ReactNode;
  /** Makes the row stand out: the total of a receipt. */
  isEmphasized?: boolean;
  /** Adds a copy button that copies this text, for account numbers and codes. */
  copyText?: string;
  /** Accessible name of the copy button. Defaults to "Copy: <label>" when the label is a string. */
  copyLabel?: string;
}

function CopyValue({ text, label }: { text: string; label: string }) {
  const t = useMessages();
  const [isCopied, copy] = useCopy();
  return (
    <>
      <IconButton
        variant="ghost"
        size="sm"
        aria-label={label}
        // Keyed, so the new icon pops in.
        icon={
          <span key={String(isCopied)} aria-hidden className="flex enter-pop">
            {isCopied ? <Check /> : <Copy />}
          </span>
        }
        onPress={() => copy(text)}
        // The button is taller than a line of text and must not make the row taller.
        className="-my-6 [--hit-y:0px]"
      />
      <span role="status" className="sr-only">
        {isCopied ? t('common.copied') : ''}
      </span>
    </>
  );
}

/** One row of a `DescriptionList`. */
function DescriptionListItem({
  label,
  children,
  isEmphasized,
  copyText,
  copyLabel,
  className,
  ...props
}: DescriptionListItemProps) {
  const t = useMessages();
  return (
    <div
      {...props}
      className={cx(
        'flex gap-x-16 gap-y-2',
        'group-data-[orientation=vertical]/dl:flex-col group-data-[orientation=horizontal]/dl:justify-between',
        'group-data-[divided]/dl:border-b group-data-[divided]/dl:border-secondary group-data-[divided]/dl:py-12 group-data-[divided]/dl:last:border-b-0',
        className,
      )}
    >
      <dt
        className={cx(
          'min-w-0 break-words',
          'group-data-[orientation=horizontal]/dl:max-w-1/2 group-data-[orientation=horizontal]/dl:shrink-0',
          'group-data-[orientation=horizontal]/dl:group-data-[align=start]/dl:w-1/3',
          isEmphasized ? 'font-semibold text-primary' : 'text-secondary',
        )}
      >
        {label}
      </dt>
      <dd
        className={cx(
          'm-0 flex min-w-0 flex-1 items-start gap-4 text-primary',
          'group-data-[orientation=horizontal]/dl:group-data-[align=end]/dl:justify-end group-data-[orientation=horizontal]/dl:group-data-[align=end]/dl:text-end',
          isEmphasized && 'font-semibold',
        )}
      >
        <div className="min-w-0 break-words tabular-nums">{children}</div>
        {copyText !== undefined && (
          <CopyValue
            text={copyText}
            label={
              copyLabel ?? (typeof label === 'string' ? t('descriptionList.copy', { name: label }) : t('common.copy'))
            }
          />
        )}
      </dd>
    </div>
  );
}

export const DescriptionList = Object.assign(DescriptionListRoot, { Item: DescriptionListItem });
