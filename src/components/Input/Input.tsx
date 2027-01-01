import type { ReactNode } from 'react';
import { Group, Input as AriaInput, type InputProps as AriaInputProps } from 'react-aria-components';
import { cx } from '../../utils/cx';

export type InputVariant = 'outline' | 'filled' | 'underlined';
export type InputSize = 'sm' | 'md' | 'lg';

export interface InputProps extends Omit<AriaInputProps, 'className' | 'size'> {
  variant?: InputVariant;
  size?: InputSize;
  startContent?: ReactNode;
  endContent?: ReactNode;
  /** Label rendered inside the field above the value (Text Field "Label placement = inside"). */
  insideLabel?: ReactNode;
  className?: string;
}

/**
 * Shared by Input and TextArea. The Group carries the field chrome; invalid/disabled come from the parent field.
 * State priority: disabled > invalid > read-only > success > focus > hover. Hover never repaints a focused or invalid field.
 */
export const fieldVariants: Record<InputVariant, string> = {
  // Rule 5: the border is always 1px; focus adds an inset 1px shadow in the same colour, so nothing shifts.
  // Rule 4: `--ring` is the focus colour, switched to danger while invalid, so blue and red never mix.
  outline:
    '[--ring:var(--border-color-focus)] data-invalid:[--ring:var(--border-color-status-danger)] border border-strong bg-primary not-focus-within:not-data-invalid:data-hovered:border-strong-hover focus-within:border-(--ring) focus-within:field-ring data-invalid:border-status-danger data-disabled:border-disabled data-disabled:bg-state-disabled',
  filled:
    '[--ring:var(--border-color-focus)] data-invalid:[--ring:var(--border-color-status-danger)] border border-transparent bg-fill-secondary not-focus-within:not-data-invalid:data-hovered:bg-(--fill-secondary,var(--background-color-tertiary)) focus-within:border-(--ring) focus-within:field-ring data-invalid:border-status-danger data-invalid:bg-field-danger data-disabled:bg-state-disabled',
  underlined:
    '[--field-button:24px]! [--edge-button:-2px] [--ring:var(--border-color-focus)] data-invalid:[--ring:var(--border-color-status-danger)] rounded-none border-b border-strong not-focus-within:not-data-invalid:data-hovered:border-strong-hover focus-within:border-(--ring) focus-within:field-ring-underlined data-invalid:border-status-danger data-disabled:border-disabled',
};

/**
 * The same chrome for fields that are buttons (Select, Cascader and other pickers). A button keeps focus after a mouse
 * click or after its popover closes, so the ring here follows keyboard focus (`data-focus-visible`) only; a field that
 * is simply focused by the mouse looks at rest.
 */
export const buttonFieldVariants: Record<InputVariant, string> = {
  outline:
    '[--ring:var(--border-color-focus)] data-invalid:[--ring:var(--border-color-status-danger)] border border-strong bg-primary not-data-focus-visible:not-data-invalid:data-hovered:border-strong-hover data-focus-visible:border-(--ring) data-focus-visible:field-ring data-invalid:border-status-danger data-disabled:border-disabled data-disabled:bg-state-disabled',
  filled:
    '[--ring:var(--border-color-focus)] data-invalid:[--ring:var(--border-color-status-danger)] border border-transparent bg-fill-secondary not-data-focus-visible:not-data-invalid:data-hovered:bg-(--fill-secondary,var(--background-color-tertiary)) data-focus-visible:border-(--ring) data-focus-visible:field-ring data-invalid:border-status-danger data-invalid:bg-field-danger data-disabled:bg-state-disabled',
  underlined:
    '[--field-button:24px]! [--edge-button:-2px] [--ring:var(--border-color-focus)] data-invalid:[--ring:var(--border-color-status-danger)] rounded-none border-b border-strong not-data-focus-visible:not-data-invalid:data-hovered:border-strong-hover data-focus-visible:border-(--ring) data-focus-visible:field-ring-underlined data-invalid:border-status-danger data-disabled:border-disabled',
};

/** Rule 4: the focus ring of an invalid control is red, never blue. */
export const focusRingDanger = 'focus-ring-danger';

/** Open (popover shown) state for Select, ComboBox, Cascader: same ring, no border-width change. */
export const fieldOpen: Record<InputVariant, string> = {
  outline: 'border-(--ring)! field-ring',
  filled: 'border-(--ring)! field-ring',
  underlined: 'border-(--ring)! field-ring-underlined',
};

/**
 * Read-only looks the same in every variant: no fill, a quiet border and the value in its usual colour, so it reads as
 * text and not as a switched-off field. The parts that change the value (carets, steppers, Clear) are left out by the
 * fields. The root carries `data-readonly`. In high contrast all borders have one colour, so there the border is dashed.
 */
const fieldReadOnly =
  'group-data-readonly:not-data-disabled:bg-transparent! group-data-readonly:not-data-disabled:not-data-invalid:not-focus-within:border-secondary! group-data-readonly:not-data-disabled:forced-colors:border-dashed';

/** A checked value: the root carries `data-success`. Focus keeps its thicker ring, in green. */
const fieldSuccess =
  'group-data-success:not-group-data-readonly:not-data-disabled:not-data-invalid:[--ring:var(--border-color-status-success)]! group-data-success:not-group-data-readonly:not-data-disabled:not-data-invalid:border-status-success!';

export const fieldBase =
  // Focus and hover ease in; a field that turns invalid gives one short shake (none under reduced motion).
  'group flex gap-8 outline-none transition-[background-color,border-color,box-shadow] duration-(--duration-fast) ease-standard motion-reduce:transition-none data-invalid:animate-[noda-shake_var(--duration-slow)_var(--ease-standard)] motion-reduce:data-invalid:animate-none [&_svg]:shrink-0 [&_svg]:text-icon-secondary group-data-disabled:[&_svg]:text-icon-disabled ' +
  // An icon at the start or the end is as far from the side as from the top and the bottom, see `fieldSizes.edge`.
  '[&>svg:first-child]:ms-(--edge) [&>svg:last-child]:me-(--edge) ' +
  `${fieldReadOnly} ${fieldSuccess}`;

export const fieldText =
  'w-full min-w-0 self-stretch text-ellipsis bg-transparent text-primary outline-none placeholder:text-placeholder data-disabled:text-disabled data-disabled:placeholder:text-disabled group-data-readonly:placeholder:text-transparent';

/**
 * Field heights and paddings, shared by Select, Native Select and the other pickers.
 *
 * `edge` keeps what stands at the side of a field equally far from the three sides it touches. The padding is made for
 * text, so these are margins on top of it: `--edge` for an icon (8, 10 and 14 px from the sides in sm, md and lg),
 * `--edge-swatch` for a colour swatch, which is larger in lg, and `--edge-button` for a `fieldButton` (4 px in every size).
 * `--field-scale` makes the corners of sm smaller: with the full 16 px a field 32 px high would be a pill.
 * An underlined field has no side padding: leave `edge` out, its icons stand at the very end of the line.
 */
export const fieldSizes: Record<
  InputSize,
  { box: string; inside: string; text: string; icon: string; edge: string; edgeInside: string }
> = {
  sm: {
    box: 'h-32 px-12',
    inside: 'min-h-56 px-12',
    text: 'text-p3',
    icon: '[--field-scale:0.75] [&_svg]:size-16 [--field-button:24px]',
    edge: '[--edge:-5px] [--edge-swatch:-5px] [--edge-button:-9px]',
    edgeInside: '[--edge:7px]',
  },
  md: {
    box: 'h-40 px-12',
    inside: 'min-h-56 px-12',
    text: 'text-p2',
    icon: '[&_svg]:size-20 [--field-button:32px]',
    edge: '[--edge:-3px] [--edge-swatch:-3px] [--edge-button:-9px]',
    edgeInside: '[--edge:5px]',
  },
  lg: {
    box: 'h-48 px-16',
    inside: 'min-h-64 px-16',
    text: 'text-p1',
    icon: '[&_svg]:size-20 [--field-button:40px]',
    edge: '[--edge:-3px] [--edge-swatch:-5px] [--edge-button:-13px]',
    edgeInside: '[--edge:5px]',
  },
};

/** Place and corners of a button at the end of a field: 4 px from the top, the bottom and the side, concentric with the field. */
export const fieldButtonPlace =
  'last:me-(--edge-button) rounded-[max(0px,calc(var(--shape-input-container)*var(--field-scale,1)-4px))]!';

/** A quiet icon button at the end of a field: a caret, Clear, the calendar. Several stand side by side without a gap. */
export const fieldButton = `hit-area flex size-(--field-button) shrink-0 cursor-default items-center justify-center outline-none not-last:-me-8 ${fieldButtonPlace} data-hovered:bg-state-hover data-pressed:bg-state-pressed data-focus-visible:focus-ring`;

/** The bare input, for building your own field. For a labelled field with help and error text use Text Field. */
export function Input({
  variant = 'outline',
  size = 'md',
  startContent,
  endContent,
  insideLabel,
  className,
  ...props
}: InputProps) {
  const s = fieldSizes[size];
  const [h, px] = (insideLabel ? s.inside : s.box).split(' ');
  return (
    <Group
      className={cx(
        fieldBase,
        'items-center',
        variant !== 'underlined' &&
          `${px} ${insideLabel ? s.edgeInside : s.edge} rounded-[calc(var(--shape-input-container)*var(--field-scale,1))]`,
        h,
        s.icon,
        fieldVariants[variant],
        className,
      )}
    >
      {startContent}
      <div className="flex min-w-0 flex-1 flex-col justify-center self-stretch">
        {insideLabel}
        <AriaInput {...props} className={`${fieldText} ${insideLabel ? 'min-h-24 text-p1' : `flex-1 ${s.text}`}`} />
      </div>
      {endContent}
    </Group>
  );
}
