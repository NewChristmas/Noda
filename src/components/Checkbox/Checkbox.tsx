import type { ReactNode } from 'react';
import {
  Checkbox as AriaCheckbox,
  CheckboxGroup as AriaCheckboxGroup,
  Label,
  composeRenderProps,
  type CheckboxGroupProps as AriaCheckboxGroupProps,
  type CheckboxProps as AriaCheckboxProps,
} from 'react-aria-components';
import { focusRingDanger } from '../Input/Input';
import { HelperText, type HelperTextProps } from '../HelperText/HelperText';
import { cx } from '../../utils/cx';

export type CheckboxSize = 'sm' | 'md';

export interface CheckboxProps extends AriaCheckboxProps {
  size?: CheckboxSize;
  description?: ReactNode;
  /** Shown instead of the description while the checkbox is invalid (e.g. a required one after a failed submit). */
  errorMessage?: ReactNode;
}

const sizes: Record<CheckboxSize, { control: string; box: string; icon: string; label: string; desc: string }> = {
  sm: { control: 'h-20', box: 'size-16', icon: 'size-16', label: 'text-p2', desc: 'text-p3' },
  md: { control: 'h-24', box: 'size-20', icon: 'size-20', label: 'text-p1', desc: 'text-p2' },
};

export interface CheckboxIndicatorProps {
  size?: CheckboxSize;
  isSelected?: boolean;
  isIndeterminate?: boolean;
  isHovered?: boolean;
  isDisabled?: boolean;
  isReadOnly?: boolean;
  isInvalid?: boolean;
  isFocusVisible?: boolean;
}

/** The animated box. Also used by Checkbox Button. Needs a `group/cb` ancestor for the pressed state. */
export function CheckboxIndicator({
  size = 'md',
  isSelected,
  isIndeterminate,
  isHovered,
  isDisabled,
  isReadOnly,
  isInvalid,
  isFocusVisible,
}: CheckboxIndicatorProps) {
  const s = sizes[size];
  const on = isSelected || isIndeterminate;
  const box = isDisabled
    ? on
      ? 'border-transparent'
      : 'bg-state-disabled border-disabled'
    : isReadOnly
      ? isInvalid
        ? 'border-status-danger'
        : 'border-secondary forced-colors:border-dashed'
      : on
        ? 'border-transparent'
        : `bg-primary ${isInvalid ? 'border-status-danger' : isHovered ? 'border-strong-hover' : 'border-strong'}`;
  const fill = isDisabled
    ? 'bg-fill-tertiary'
    : isReadOnly
      ? 'bg-transparent'
      : isInvalid
        ? 'bg-status-danger'
        : isHovered
          ? 'bg-state-accent-hover'
          : 'bg-accent';
  return (
    <span className={`flex shrink-0 items-center ${s.control}`}>
      {/* Motion: the fill grows in from 70%, the check draws itself, the box shrinks to 95% while pressed. */}
      <span
        className={`relative flex items-center justify-center rounded-(--shape-checkbox-box) border transition-[background-color,border-color,box-shadow,scale] duration-(--duration-fast) ease-standard group-data-pressed/cb:scale-95 motion-reduce:transition-none ${s.box} ${box} ${isFocusVisible ? (isInvalid ? `outline-none ${focusRingDanger}` : 'focus-ring') : ''}`}
      >
        <span
          className={`absolute -inset-px rounded-(--shape-checkbox-box) transition-[scale,opacity,background-color] duration-[100ms,200ms,100ms] ease-linear motion-reduce:transition-none ${fill} ${on ? 'scale-100 opacity-100' : 'scale-70 opacity-0'}`}
        />
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
          className={`relative shrink-0 ${s.icon} ${isDisabled ? 'text-icon-disabled' : isReadOnly ? 'text-icon-primary' : 'text-icon-on-color'}`}
        >
          <path
            d="M5.6 10.4l2.9 2.5 5.9-5.8"
            pathLength={1}
            strokeDasharray={1}
            className={`motion-reduce:transition-none ${isSelected && !isIndeterminate ? '[stroke-dashoffset:0] transition-[stroke-dashoffset] delay-[15ms] duration-150 ease-linear' : '[stroke-dashoffset:1] transition-[stroke-dashoffset] duration-200 ease-linear'}`}
          />
          <path
            d="M7 10h6"
            className={`transition-opacity duration-200 ease-linear motion-reduce:transition-none ${isIndeterminate ? 'opacity-100' : 'opacity-0'}`}
          />
        </svg>
      </span>
    </span>
  );
}

export function Checkbox({ size = 'md', description, errorMessage, className, children, ...props }: CheckboxProps) {
  const s = sizes[size];
  return (
    <AriaCheckbox
      {...props}
      className={composeRenderProps(className, (cn) =>
        cx('group/cb hit-area inline-flex max-w-full cursor-default items-start gap-8 outline-none', cn),
      )}
    >
      {composeRenderProps(
        children,
        (kids, { isSelected, isIndeterminate, isHovered, isDisabled, isReadOnly, isInvalid, isFocusVisible }) => {
          return (
            <>
              <CheckboxIndicator
                size={size}
                {...{ isSelected, isIndeterminate, isHovered, isDisabled, isReadOnly, isInvalid, isFocusVisible }}
              />
              {(kids || description || errorMessage) && (
                <span className={`flex min-w-0 flex-col break-words ${isDisabled ? 'text-disabled' : ''}`}>
                  <span data-part="label" className={`${s.label} ${isDisabled ? '' : 'text-primary'}`}>
                    {kids}
                  </span>
                  {isInvalid && errorMessage ? (
                    <span data-part="error" className={`${s.desc} text-status-danger`}>
                      {errorMessage}
                    </span>
                  ) : (
                    description && (
                      <span className={`${s.desc} ${isDisabled ? '' : 'text-secondary'}`}>{description}</span>
                    )
                  )}
                </span>
              )}
            </>
          );
        },
      )}
    </AriaCheckbox>
  );
}

export interface CheckboxGroupProps extends AriaCheckboxGroupProps {
  label?: ReactNode;
  description?: ReactNode;
  errorMessage?: HelperTextProps['children'];
  orientation?: 'vertical' | 'horizontal';
}

export function CheckboxGroup({
  label,
  description,
  errorMessage,
  orientation = 'vertical',
  className,
  children,
  ...props
}: CheckboxGroupProps) {
  return (
    <AriaCheckboxGroup {...props} className={composeRenderProps(className, (cn) => cx('flex flex-col gap-8', cn))}>
      {composeRenderProps(children, (kids) => (
        <>
          {label && <Label className="text-p2 font-medium text-primary">{label}</Label>}
          <div
            className={`flex ${orientation === 'vertical' ? 'flex-col gap-12 [--hit-reach-y:6px]' : 'flex-wrap gap-24'}`}
          >
            {kids}
          </div>
          {description && <HelperText size="sm">{description}</HelperText>}
          <HelperText type="error" size="sm">
            {errorMessage}
          </HelperText>
        </>
      ))}
    </AriaCheckboxGroup>
  );
}
