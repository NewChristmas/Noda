import { useContext, type ReactNode } from 'react';
import {
  Button,
  Input,
  NumberField as AriaNumberField,
  NumberFieldStateContext,
  type NumberFieldProps as AriaNumberFieldProps,
} from 'react-aria-components';
import { Minus, Plus } from 'lucevias';
import { HelperText } from '../HelperText/HelperText';
import { Label } from '../Label/Label';
import { cx } from '../../utils/cx';

export type NumberStepperVariant = 'secondary' | 'bordered';
export type NumberStepperSize = 'sm' | 'md' | 'lg';

export interface NumberStepperProps extends Omit<AriaNumberFieldProps, 'children' | 'className'> {
  variant?: NumberStepperVariant;
  size?: NumberStepperSize;
  /** Figma "Layout = reversed": + on the left, − on the right. */
  isReversed?: boolean;
  label?: ReactNode;
  description?: ReactNode;
  className?: string;
}

const sizes: Record<NumberStepperSize, { btn: string; h: string; value: string; icon: string }> = {
  sm: { btn: 'size-24', h: 'h-24', value: 'w-24 text-p3', icon: '[&_svg]:size-16' },
  md: { btn: 'size-32', h: 'h-32', value: 'w-32 text-p2', icon: '[&_svg]:size-20' },
  lg: { btn: 'size-40', h: 'h-40', value: 'w-40 text-p1', icon: '[&_svg]:size-20' },
};

/** The value box is 3 characters wide, so anything above 99 reads “99+” (the real value stays in the input and aria). */
function StepperInput({ className }: { className: string }) {
  const n = useContext(NumberFieldStateContext)?.numberValue;
  const over = n !== undefined && n > 99;
  return (
    <span className="relative inline-flex">
      <Input className={`peer ${className} ${over ? 'not-focus:text-transparent!' : ''}`} />
      {over && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 flex items-center justify-center font-medium text-primary peer-focus:hidden"
        >
          99+
        </span>
      )}
    </span>
  );
}

export function NumberStepper({
  variant = 'secondary',
  size = 'md',
  isReversed,
  label,
  description,
  className,
  ...props
}: NumberStepperProps) {
  const s = sizes[size];
  const button = `relative flex shrink-0 cursor-default items-center justify-center rounded-(--shape-number-stepper-control) bg-fill-tertiary text-primary outline-none transition-[color,background-color,scale] duration-(--duration-fast) ease-standard press-scale after:absolute after:top-1/2 after:left-1/2 after:size-44 after:-translate-x-1/2 after:-translate-y-1/2 data-hovered:state-hover data-pressed:state-pressed data-focus-visible:focus-ring data-disabled:text-disabled ${s.btn} ${s.icon}`;
  return (
    <AriaNumberField maxValue={100} {...props} className={`group inline-flex w-fit flex-col gap-8 ${className ?? ''}`}>
      {label && <Label size={size === 'lg' ? 'md' : 'sm'}>{label}</Label>}
      <div
        className={cx(
          'flex items-center',
          isReversed && 'flex-row-reverse',
          variant === 'bordered' &&
            'w-fit rounded-(--shape-number-stepper-control) border border-strong bg-primary p-4 group-data-disabled:border-disabled group-data-readonly:not-group-data-disabled:border-secondary group-data-readonly:not-group-data-disabled:bg-transparent group-data-readonly:forced-colors:border-dashed',
        )}
      >
        {!props.isReadOnly && (
          <Button slot="decrement" className={button}>
            <Minus aria-hidden />
          </Button>
        )}
        <StepperInput
          className={`${s.value} ${props.isReadOnly ? s.h : ''} min-w-0 bg-transparent text-center font-medium text-primary tabular-nums outline-none data-focus-visible:focus-ring data-disabled:text-disabled`}
        />
        {!props.isReadOnly && (
          <Button slot="increment" className={button}>
            <Plus aria-hidden />
          </Button>
        )}
      </div>
      {description && <HelperText size="sm">{description}</HelperText>}
    </AriaNumberField>
  );
}
