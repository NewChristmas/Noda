import type { ReactNode } from 'react';
import { Label as AriaLabel, type LabelProps as AriaLabelProps } from 'react-aria-components';
import { Info } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { Tooltip } from '../Tooltip/Tooltip';

export type LabelSize = 'sm' | 'md' | 'inside';

export interface LabelProps extends AriaLabelProps {
  /** `inside` is the small secondary label used inside a field (Text Field "Label placement = inside"). */
  size?: LabelSize;
  isRequired?: boolean;
  isOptional?: boolean;
  /** Figma "Info": adds an info icon button after the label that opens a tooltip with this content. */
  info?: ReactNode;
}

const sizes: Record<LabelSize, { root: string; optional: string }> = {
  sm: { root: 'text-c2 text-primary', optional: 'text-p3' },
  md: { root: 'text-p2 font-medium text-primary', optional: 'text-p2 font-normal' },
  inside: { root: 'text-p3 text-secondary group-focus-within:text-accent', optional: 'text-p3' },
};

/** A field label with required, optional and info marks. Text Field and other fields render it themselves. Disabled colour comes from a `group` ancestor with data-disabled (e.g. TextField); with data-readonly the required and optional marks go away. */
export function Label({ size = 'md', isRequired, isOptional, info, className, children, ...props }: LabelProps) {
  const t = useMessages();
  const marks = (
    <>
      {isRequired && (
        <span aria-hidden className="text-status-danger group-data-disabled:text-disabled group-data-readonly:hidden">
          *
        </span>
      )}
      {isOptional && (
        <span
          data-part="mark"
          className={`text-secondary group-data-disabled:text-disabled group-data-readonly:hidden ${sizes[size].optional}`}
        >
          {t('label.optional')}
        </span>
      )}
    </>
  );
  // In a label of several lines the mark follows the last word; beside the text it would stand in the middle of its height.
  const isInline = typeof children === 'string' && (isRequired || isOptional);
  const label = (
    <AriaLabel
      {...props}
      data-part="label"
      className={[
        'inline-flex items-center gap-4 wrap-anywhere group-data-disabled:text-disabled',
        sizes[size].root,
        className,
      ].join(' ')}
    >
      {isInline ? (
        <span className="*:ms-4">
          {children}
          {marks}
        </span>
      ) : (
        <>
          {children}
          {marks}
        </>
      )}
    </AriaLabel>
  );
  if (!info) return label;
  return (
    <span className="inline-flex items-center gap-4">
      {label}
      <Tooltip content={info}>
        <button
          type="button"
          data-part="info"
          aria-label={t('label.info')}
          className="hit-area inline-flex size-16 shrink-0 items-center justify-center rounded-full text-icon-secondary outline-none focus-visible:focus-ring group-data-disabled:text-icon-disabled"
        >
          <Info aria-hidden className="size-16" />
        </button>
      </Tooltip>
    </span>
  );
}
