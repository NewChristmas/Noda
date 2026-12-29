import type { ReactNode } from 'react';
import {
  Label,
  Radio as AriaRadio,
  RadioGroup as AriaRadioGroup,
  composeRenderProps,
  type RadioGroupProps as AriaRadioGroupProps,
  type RadioProps as AriaRadioProps,
} from 'react-aria-components';
import { focusRingDanger } from '../Input/Input';
import { HelperText, type HelperTextProps } from '../HelperText/HelperText';
import { cx } from '../../utils/cx';

export type RadioSize = 'sm' | 'md';

export interface RadioProps extends AriaRadioProps {
  size?: RadioSize;
  description?: ReactNode;
}

const sizes: Record<RadioSize, { control: string; circle: string; dot: string; label: string; desc: string }> = {
  sm: {
    control: 'h-20',
    circle: 'size-16',
    dot: 'scale-[0.571] group-data-pressed/radio:scale-[0.762]',
    label: 'text-p2',
    desc: 'text-p3',
  },
  md: {
    control: 'h-24',
    circle: 'size-20',
    dot: 'scale-[0.556] group-data-pressed/radio:scale-[0.741]',
    label: 'text-p1',
    desc: 'text-p2',
  },
};

export interface RadioIndicatorProps {
  size?: RadioSize;
  isSelected?: boolean;
  isHovered?: boolean;
  isDisabled?: boolean;
  isReadOnly?: boolean;
  isInvalid?: boolean;
  isFocusVisible?: boolean;
}

/** The animated circle. Also used by Radio Button. Needs a `group/radio` ancestor for the pressed state. */
export function RadioIndicator({
  size = 'md',
  isSelected,
  isHovered,
  isDisabled,
  isReadOnly,
  isInvalid,
  isFocusVisible,
}: RadioIndicatorProps) {
  const s = sizes[size];
  const fill = isDisabled
    ? isSelected
      ? 'bg-fill-tertiary border-transparent'
      : 'bg-state-disabled border-disabled'
    : isReadOnly
      ? isInvalid
        ? 'border-status-danger'
        : 'border-secondary forced-colors:border-dashed'
      : isSelected
        ? `border-transparent ${isInvalid ? 'bg-status-danger' : isHovered ? 'bg-state-accent-hover' : 'bg-accent'}`
        : `bg-primary ${isInvalid ? 'border-status-danger' : isHovered ? 'border-strong-hover' : 'border-strong'}`;
  return (
    <span className={`flex shrink-0 items-center ${s.control}`}>
      <span
        className={`flex items-center justify-center rounded-full border transition-[background-color,border-color,box-shadow,scale] duration-(--duration-fast) ease-standard group-data-pressed/radio:scale-95 motion-reduce:transition-none ${s.circle} ${fill} ${isFocusVisible ? (isInvalid ? `outline-none ${focusRingDanger}` : 'focus-ring') : ''}`}
      >
        {/* Motion: a full-size disc shrinks into Figma's 8 / 10 px dot (inner box 14 / 18 px; grows a third while pressed). */}
        <span
          className={`size-full rounded-full transition-[scale,background-color] duration-200 ease-out motion-reduce:transition-none ${
            isSelected
              ? `${isDisabled ? 'bg-icon-disabled' : isReadOnly ? 'bg-icon-primary' : 'bg-icon-on-color'} ${s.dot}`
              : 'scale-100 bg-transparent'
          }`}
        />
      </span>
    </span>
  );
}

export function Radio({ size = 'md', description, className, children, ...props }: RadioProps) {
  const s = sizes[size];
  return (
    <AriaRadio
      {...props}
      className={composeRenderProps(className, (cn) =>
        cx('group/radio hit-area inline-flex max-w-full cursor-default items-start gap-8 outline-none', cn),
      )}
    >
      {composeRenderProps(
        children,
        (kids, { isSelected, isHovered, isDisabled, isReadOnly, isInvalid, isFocusVisible }) => {
          return (
            <>
              <RadioIndicator
                size={size}
                {...{ isSelected, isHovered, isDisabled, isReadOnly, isInvalid, isFocusVisible }}
              />
              {(kids || description) && (
                <span className={`flex min-w-0 flex-col break-words ${isDisabled ? 'text-disabled' : ''}`}>
                  <span className={`${s.label} ${isDisabled ? '' : 'text-primary'}`}>{kids}</span>
                  {description && (
                    <span className={`${s.desc} ${isDisabled ? '' : 'text-secondary'}`}>{description}</span>
                  )}
                </span>
              )}
            </>
          );
        },
      )}
    </AriaRadio>
  );
}

export interface RadioGroupProps extends AriaRadioGroupProps {
  label?: ReactNode;
  description?: ReactNode;
  errorMessage?: HelperTextProps['children'];
}

export function RadioGroup({
  label,
  description,
  errorMessage,
  orientation = 'vertical',
  className,
  children,
  ...props
}: RadioGroupProps) {
  return (
    <AriaRadioGroup
      {...props}
      orientation={orientation}
      className={composeRenderProps(className, (cn) => cx('flex flex-col gap-8', cn))}
    >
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
    </AriaRadioGroup>
  );
}
