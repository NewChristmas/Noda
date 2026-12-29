import type { ReactNode } from 'react';
import {
  Button,
  Group,
  Input,
  NumberField as AriaNumberField,
  type NumberFieldProps as AriaNumberFieldProps,
} from 'react-aria-components';
import { CaretDown, CaretUp, Minus, Plus } from 'lucevias';
import { FieldMessages, type FieldSuccessProps } from '../HelperText/FieldMessages';
import type { HelperTextProps } from '../HelperText/HelperText';
import { fieldBase, fieldText, fieldVariants, type InputSize, type InputVariant } from '../Input/Input';
import { Label } from '../Label/Label';
import { cx } from '../../utils/cx';

export type NumberFieldLayout = 'split' | 'stacked';

export interface NumberFieldProps extends Omit<AriaNumberFieldProps, 'children' | 'className'>, FieldSuccessProps {
  label?: ReactNode;
  /** Tooltip content for the label's info icon. */
  labelInfo?: ReactNode;
  description?: ReactNode;
  errorMessage?: HelperTextProps['children'];
  placeholder?: string;
  isOptional?: boolean;
  variant?: InputVariant;
  size?: InputSize;
  /** Figma "Stepper": `split` puts − and + on the sides, `stacked` puts carets on the right. */
  layout?: NumberFieldLayout;
  /** Figma "Stepper = none". */
  hideStepper?: boolean;
  /** Figma "Unit": static text after the value (₽, %, kg). */
  unit?: ReactNode;
  className?: string;
}

const sizes: Record<InputSize, { h: string; text: string; icon: string }> = {
  sm: { h: '[--field-scale:0.75] h-32', text: 'text-p3', icon: '[&_svg]:size-16' },
  md: { h: 'h-40', text: 'text-p2', icon: '[&_svg]:size-20' },
  lg: { h: 'h-48', text: 'text-p1', icon: '[&_svg]:size-20' },
};

const stepButton =
  'nested-radius hit-area flex shrink-0 cursor-default items-center justify-center text-icon-primary outline-none transition-colors duration-(--duration-fast) ease-standard [&_svg]:text-icon-primary! data-hovered:state-hover data-pressed:state-pressed data-focus-visible:focus-ring-inset data-disabled:bg-state-disabled data-disabled:[&_svg]:text-icon-disabled!';

// Stacked carets: the whole half is the hit target, but hover/press paint a rounded chip inside it (padding + bg-clip),
// so the fill never runs into the field's rounded corner. Figma colours: icon/secondary, icon/primary on hover.
const caret =
  'min-h-0 flex-1 leading-none [--hit-x:0px] [--hit-y:0px] [&_svg]:text-icon-secondary! data-hovered:[&_svg]:text-icon-primary! data-pressed:[&_svg]:text-icon-primary! data-focus-visible:shadow-none data-focus-visible:[&_svg]:text-icon-primary! data-focus-visible:outline-2 data-focus-visible:-outline-offset-2 data-focus-visible:outline-(--border-color-focus)';

export function NumberField({
  label,
  labelInfo,
  description,
  errorMessage,
  isSuccess,
  successMessage,
  placeholder,
  isOptional,
  variant = 'outline',
  size = 'md',
  layout = 'split',
  hideStepper,
  unit,
  className,
  ...props
}: NumberFieldProps) {
  const s = sizes[size];
  const split = layout === 'split';
  const stepper = !hideStepper && !props.isReadOnly;
  return (
    <AriaNumberField
      {...props}
      data-success={isSuccess || undefined}
      className={`group flex flex-col gap-8 ${className ?? ''}`}
    >
      {label && (
        <Label
          size={size === 'sm' ? 'sm' : 'md'}
          isRequired={props.isRequired}
          isOptional={isOptional}
          info={labelInfo}
        >
          {label}
        </Label>
      )}
      <Group
        className={cx(
          fieldBase,
          'gap-0! items-stretch p-4 [--pad:5px]',
          s.h,
          s.icon,
          s.text,
          // Rule 2: buttons sit inside the border (1px) and padding (4px), so their radius is the outer radius minus both.
          variant === 'underlined'
            ? '[--radius-outer:0px]'
            : 'rounded-(--radius-outer) [--radius-outer:calc(var(--shape-number-field-field)*var(--field-scale,1))]',
          fieldVariants[variant],
        )}
      >
        {stepper && split && (
          <Button slot="decrement" className={`${stepButton} aspect-square bg-fill-tertiary`}>
            <Minus aria-hidden />
          </Button>
        )}
        <Input
          placeholder={placeholder}
          className={`${fieldText} -my-4 px-8 tabular-nums ${split && stepper ? 'text-center' : ''}`}
        />
        {unit && (
          <span className="flex items-center pr-12 text-secondary group-data-disabled:text-disabled">{unit}</span>
        )}
        {stepper && split && (
          <Button slot="increment" className={`${stepButton} aspect-square bg-fill-tertiary`}>
            <Plus aria-hidden />
          </Button>
        )}
        {stepper && !split && (
          <div className="flex w-28 shrink-0 flex-col border-l border-primary [&_svg]:size-14">
            <Button slot="increment" className={`${stepButton} ${caret}`}>
              <CaretUp aria-hidden />
            </Button>
            <Button slot="decrement" className={`${stepButton} ${caret}`}>
              <CaretDown aria-hidden />
            </Button>
          </div>
        )}
      </Group>
      <FieldMessages {...{ description, isSuccess, successMessage, errorMessage }} />
    </AriaNumberField>
  );
}
