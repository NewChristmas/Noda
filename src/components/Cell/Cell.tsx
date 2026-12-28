import { useId, type ReactNode } from 'react';
import { CaretDown } from 'lucevias';
import { Button, ListBox, ListBoxItem, Popover, Select, SelectValue, type SelectProps } from 'react-aria-components';
import { Slider, type SliderProps } from '../Slider/Slider';
import { Switch, type SwitchProps } from '../Switch/Switch';

export type CellVariant = 'default' | 'secondary';

interface CellBase {
  /** `default` has bg/primary and a border, `secondary` is bg/secondary. */
  variant?: CellVariant;
  /** Figma "Label". */
  label: string;
}

const variants: Record<CellVariant, string> = {
  default: 'border border-secondary bg-primary',
  secondary: 'border border-transparent bg-secondary',
};

export const cellRow = (variant: CellVariant) =>
  `relative flex min-h-48 w-full items-center gap-12 rounded-(--shape-cell-container) px-16 py-12 text-p2 ${variants[variant]}`;

const labelClass = (isDisabled?: boolean) =>
  `min-w-0 flex-1 text-p2 break-words ${isDisabled ? 'text-disabled' : 'text-primary'}`;

export interface CellSwitchProps
  extends CellBase,
    Omit<SwitchProps, 'children' | 'size' | 'labelPlacement' | 'description' | 'thumbIcon'> {}

/** A settings row with a switch. */
export function CellSwitch({ variant = 'default', label, isDisabled, className, ...props }: CellSwitchProps) {
  const id = useId();
  return (
    <div className={`${cellRow(variant)} ${className ?? ''}`}>
      <span id={id} className={labelClass(isDisabled)}>
        {label}
      </span>
      <Switch {...props} isDisabled={isDisabled} aria-labelledby={id} />
    </div>
  );
}

export interface CellSelectProps
  extends CellBase,
    Omit<SelectProps<{ id: string; label: string }>, 'children' | 'className' | 'items'> {
  /** The choices. */
  options: { id: string; label: string }[];
  className?: string;
}

/** A settings row with a select: the value in `text/secondary` and a caret. The whole row opens the list. */
export function CellSelect({ variant = 'default', label, options, className, ...props }: CellSelectProps) {
  return (
    <Select
      {...props}
      aria-label={label}
      className={`${cellRow(variant)} has-data-focus-visible:focus-ring ${className ?? ''}`}
    >
      <span aria-hidden className={labelClass(props.isDisabled)}>
        {label}
      </span>
      <Button className="flex max-w-3/5 min-w-0 items-center gap-4 text-secondary outline-none after:absolute after:inset-0 after:rounded-[inherit] data-disabled:text-disabled [&_svg]:size-20">
        <SelectValue className="min-w-0 truncate text-p2" />
        <CaretDown aria-hidden className="shrink-0 caret-turn" />
      </Button>
      <Popover className="w-(--trigger-width) min-w-160 rounded-12 border border-secondary bg-primary p-4 shadow-2">
        <ListBox className="outline-none">
          {options.map((o) => (
            <ListBoxItem
              key={o.id}
              id={o.id}
              textValue={o.label}
              className="cursor-default rounded-8 px-12 py-8 text-p2 text-primary outline-none data-focused:bg-state-hover data-focused:forced-highlight data-selected:font-medium"
            >
              {o.label}
            </ListBoxItem>
          ))}
        </ListBox>
      </Popover>
    </Select>
  );
}

export interface CellSliderProps extends CellBase, Omit<SliderProps, 'label' | 'size' | 'children'> {}

/** A settings row with the label and value on top and a small slider below. */
export function CellSlider({ variant = 'default', label, className, ...props }: CellSliderProps) {
  return (
    <div className={`${cellRow(variant)} !items-stretch ${className ?? ''}`}>
      <Slider {...props} size="sm" label={<span className="font-normal">{label}</span>}>
        <Slider.Output className="text-secondary" />
      </Slider>
    </div>
  );
}

export interface CellColorProps extends CellBase {
  /** The color as a CSS value, e.g. `#0066CC`. Shown as text and as the swatch. */
  color: string;
  /** Name of the color for screen readers, e.g. “blue”. Read after the value. */
  colorName?: string;
  isDisabled?: boolean;
  onPress?: () => void;
  className?: string;
}

/** A settings row that shows a color. Pressing it is up to you: open a picker in `onPress`. */
export function CellColor({
  variant = 'default',
  label,
  color,
  colorName,
  isDisabled,
  onPress,
  className,
}: CellColorProps) {
  return (
    <Button
      isDisabled={isDisabled}
      onPress={onPress}
      aria-label={[label, color, colorName].filter(Boolean).join(', ')}
      className={`${cellRow(variant)} cursor-default outline-none data-focus-visible:focus-ring ${className ?? ''}`}
    >
      <span className={`${labelClass(isDisabled)} text-left`}>{label}</span>
      <span className={isDisabled ? 'text-disabled' : 'text-secondary'}>{color}</span>
      <span
        className={`size-20 shrink-0 forced-color-adjust-none rounded-full border border-secondary ${isDisabled ? 'opacity-50' : ''}`}
        style={{ background: color }}
      />
    </Button>
  );
}

/** Row shell for your own control. Keep the geometry; put one control on the right. */
export function Cell({
  variant = 'default',
  children,
  className,
}: {
  variant?: CellVariant;
  children: ReactNode;
  className?: string;
}) {
  return <div className={`${cellRow(variant)} ${className ?? ''}`}>{children}</div>;
}
