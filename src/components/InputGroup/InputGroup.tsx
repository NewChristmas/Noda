import {
  Children,
  cloneElement,
  isValidElement,
  type ChangeEventHandler,
  type ReactElement,
  type ReactNode,
} from 'react';
import {
  Button,
  Group,
  Input,
  TextField as AriaTextField,
  type PressEvent,
  type TextFieldProps as AriaTextFieldProps,
} from 'react-aria-components';
import { CaretDown } from 'lucevias';
import { FieldMessages, type FieldSuccessProps } from '../HelperText/FieldMessages';
import type { HelperTextProps } from '../HelperText/HelperText';
import { fieldBase, fieldText, fieldVariants, type InputSize, type InputVariant } from '../Input/Input';
import { Label } from '../Label/Label';
import { cx } from '../../utils/cx';
import { ellipsis } from '../../utils/label';
import { useReadOnlySelect } from '../../utils/useReadOnlySelect';
import { isPart } from '../../utils/isPart';

export type AddonType = 'text' | 'icon' | 'select' | 'button';

export interface AddonProps {
  /** Figma "Type". `select` renders a native select: pass `<option>`s as children. */
  type?: AddonType;
  /** Set by InputGroup.Prefix / InputGroup.Suffix. */
  position?: 'start' | 'end';
  size?: InputSize;
  /** Required for `select` and `button` add-ons without visible text, and for `select` always ("Currency"). */
  'aria-label'?: string;
  isDisabled?: boolean;
  /** Set by InputGroup. Locks a `select` add-on; a `button` one, such as Copy, keeps working. */
  isReadOnly?: boolean;
  /** `button` add-on. */
  onPress?: (e: PressEvent) => void;
  /** `select` add-on. */
  value?: string;
  defaultValue?: string;
  onChange?: ChangeEventHandler<HTMLSelectElement>;
  children?: ReactNode;
}

const heights: Record<InputSize, string> = { sm: 'text-p3', md: 'text-p2', lg: 'text-p1' };
// An icon is as far from the sides as from the top and the bottom.
const iconPadding: Record<InputSize, string> = { sm: 'px-7', md: 'px-9', lg: 'px-13' };
// The 16 px caret of a select, the same way: its place and the room it takes.
const caretEdge: Record<InputSize, [string, string]> = {
  sm: ['inset-e-7', 'pr-31'],
  md: ['inset-e-11', 'pr-35'],
  lg: ['inset-e-15', 'pr-39'],
};
const inset = 'focus-visible:focus-ring-inset';

/** The attached part of an Input Group. Use InputGroup.Prefix or InputGroup.Suffix. */
export function InputGroupAddon({
  type = 'text',
  position = 'start',
  size = 'md',
  isDisabled,
  isReadOnly,
  onPress,
  children,
  value,
  defaultValue,
  onChange,
  ...aria
}: AddonProps) {
  const locked = useReadOnlySelect(isReadOnly);
  const divider = position === 'start' ? 'border-r' : 'border-l';
  const base = `flex items-center ${type === 'icon' ? 'shrink-0' : 'min-w-0'} ${divider} border-primary group-data-readonly:border-secondary ${type === 'icon' ? iconPadding[size] : 'px-12'} ${heights[size]}`;
  if (type === 'button') {
    return (
      <Button
        {...aria}
        isDisabled={isDisabled}
        onPress={onPress}
        className={`${base} cursor-default bg-accent font-medium text-on-color outline-none transition-colors duration-(--duration-fast) ease-standard data-hovered:bg-state-accent-hover data-pressed:bg-state-accent-pressed data-focus-visible:focus-ring-inset data-disabled:bg-state-disabled data-disabled:text-disabled`}
      >
        {ellipsis(children)}
      </Button>
    );
  }
  const tone =
    'bg-secondary text-secondary group-data-disabled:bg-state-disabled group-data-disabled:text-disabled group-data-readonly:not-group-data-disabled:bg-transparent';
  if (type === 'select') {
    return (
      <span
        className={`relative flex min-w-0 ${divider} border-primary group-data-readonly:border-secondary ${tone} ${heights[size]}`}
      >
        <select
          {...aria}
          disabled={isDisabled}
          value={value}
          defaultValue={defaultValue}
          onChange={onChange}
          {...locked}
          className={`h-full min-w-0 appearance-none text-ellipsis bg-transparent ${isReadOnly ? 'pointer-events-none pr-12' : caretEdge[size][1]} pl-12 text-inherit outline-none ${inset}`}
        >
          {children}
        </select>
        {!isReadOnly && (
          <CaretDown
            aria-hidden
            className={`pointer-events-none absolute top-1/2 size-16! -translate-y-1/2 ${caretEdge[size][0]}`}
          />
        )}
      </span>
    );
  }
  return <span className={`${base} ${tone}`}>{ellipsis(children)}</span>;
}

type AddonElement = ReactElement<AddonProps>;
const Prefix = (props: AddonProps) => <InputGroupAddon {...props} position="start" />;
const Suffix = (props: AddonProps) => <InputGroupAddon {...props} position="end" />;

export interface InputGroupProps extends Omit<AriaTextFieldProps, 'children' | 'className'>, FieldSuccessProps {
  label?: ReactNode;
  labelInfo?: ReactNode;
  description?: ReactNode;
  errorMessage?: HelperTextProps['children'];
  placeholder?: string;
  isOptional?: boolean;
  variant?: InputVariant;
  size?: InputSize;
  /** `InputGroup.Prefix` and / or `InputGroup.Suffix`. */
  children?: ReactNode;
  className?: string;
}

const sizes: Record<InputSize, string> = {
  sm: '[--field-scale:0.75] h-32 text-p3 [&_svg]:size-16',
  md: 'h-40 text-p2 [&_svg]:size-20',
  lg: 'h-48 text-p1 [&_svg]:size-20',
};

export function InputGroup({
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
  children,
  className,
  ...props
}: InputGroupProps) {
  const slots = Children.toArray(children).filter(isValidElement) as AddonElement[];
  const place = (el: AddonElement) => cloneElement(el, { size, isReadOnly: props.isReadOnly });
  return (
    <AriaTextField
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
          'gap-0! items-stretch overflow-hidden',
          sizes[size],
          variant !== 'underlined' && 'rounded-[calc(var(--shape-input-group-field)*var(--field-scale,1))]',
          fieldVariants[variant],
        )}
      >
        {slots.filter((e) => isPart(e, Prefix)).map(place)}
        <Input placeholder={placeholder} className={`${fieldText} min-w-1/3! flex-1 px-12`} />
        {slots.filter((e) => isPart(e, Suffix)).map(place)}
      </Group>
      <FieldMessages {...{ description, isSuccess, successMessage, errorMessage }} />
    </AriaTextField>
  );
}
InputGroup.Prefix = Prefix;
InputGroup.Suffix = Suffix;
InputGroup.Addon = InputGroupAddon;
