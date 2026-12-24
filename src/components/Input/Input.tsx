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
 * State priority: disabled > invalid > focus > hover. Hover never repaints a focused or invalid field.
 */
export const fieldVariants: Record<InputVariant, string> = {
  // Rule 5: the border is always 1px; focus adds an inset 1px shadow in the same colour, so nothing shifts.
  // Rule 4: `--ring` is the focus colour, switched to danger while invalid, so blue and red never mix.
  outline:
    '[--ring:var(--border-color-focus)] data-invalid:[--ring:var(--border-color-status-danger)] border border-strong bg-primary not-focus-within:not-data-invalid:data-hovered:border-strong-hover focus-within:border-(--ring) focus-within:shadow-[inset_0_0_0_1px_var(--ring)] data-invalid:border-status-danger data-disabled:border-disabled data-disabled:bg-state-disabled',
  filled:
    '[--ring:var(--border-color-focus)] data-invalid:[--ring:var(--border-color-status-danger)] border border-transparent bg-(--fill-secondary,var(--background-color-secondary)) not-focus-within:not-data-invalid:data-hovered:bg-(--fill-secondary,var(--background-color-tertiary)) focus-within:border-(--ring) focus-within:shadow-[inset_0_0_0_1px_var(--ring)] data-invalid:border-status-danger data-invalid:bg-status-danger-subtle data-disabled:bg-state-disabled',
  underlined:
    '[--ring:var(--border-color-focus)] data-invalid:[--ring:var(--border-color-status-danger)] rounded-none border-b border-strong not-focus-within:not-data-invalid:data-hovered:border-strong-hover focus-within:border-(--ring) focus-within:shadow-[inset_0_-1px_0_var(--ring)] data-invalid:border-status-danger data-disabled:border-disabled',
};

/**
 * The same chrome for fields that are buttons (Select, Cascader and other pickers). A button keeps focus after a mouse
 * click or after its popover closes, so the ring here follows keyboard focus (`data-focus-visible`) only; a field that
 * is simply focused by the mouse looks at rest.
 */
export const buttonFieldVariants: Record<InputVariant, string> = {
  outline:
    '[--ring:var(--border-color-focus)] data-invalid:[--ring:var(--border-color-status-danger)] border border-strong bg-primary not-data-focus-visible:not-data-invalid:data-hovered:border-strong-hover data-focus-visible:border-(--ring) data-focus-visible:shadow-[inset_0_0_0_1px_var(--ring)] data-invalid:border-status-danger data-disabled:border-disabled data-disabled:bg-state-disabled',
  filled:
    '[--ring:var(--border-color-focus)] data-invalid:[--ring:var(--border-color-status-danger)] border border-transparent bg-(--fill-secondary,var(--background-color-secondary)) not-data-focus-visible:not-data-invalid:data-hovered:bg-(--fill-secondary,var(--background-color-tertiary)) data-focus-visible:border-(--ring) data-focus-visible:shadow-[inset_0_0_0_1px_var(--ring)] data-invalid:border-status-danger data-invalid:bg-status-danger-subtle data-disabled:bg-state-disabled',
  underlined:
    '[--ring:var(--border-color-focus)] data-invalid:[--ring:var(--border-color-status-danger)] rounded-none border-b border-strong not-data-focus-visible:not-data-invalid:data-hovered:border-strong-hover data-focus-visible:border-(--ring) data-focus-visible:shadow-[inset_0_-1px_0_var(--ring)] data-invalid:border-status-danger data-disabled:border-disabled',
};

/** Rule 4: the focus ring of an invalid control is red, never blue. */
export const focusRingDanger =
  'shadow-[0_0_0_2px_var(--background-color-primary),0_0_0_4px_var(--border-color-status-danger)]';

/** Open (popover shown) state for Select, ComboBox, Cascader: same ring, no border-width change. */
export const fieldOpen: Record<InputVariant, string> = {
  outline: 'border-(--ring)! shadow-[inset_0_0_0_1px_var(--ring)]',
  filled: 'border-(--ring)! shadow-[inset_0_0_0_1px_var(--ring)]',
  underlined: 'border-(--ring)! shadow-[inset_0_-1px_0_var(--ring)]',
};

export const fieldBase =
  // Focus and hover ease in; a field that turns invalid gives one short shake (none under reduced motion).
  'group flex gap-8 outline-none transition-[background-color,border-color,box-shadow] duration-(--duration-fast) ease-standard motion-reduce:transition-none data-invalid:animate-[noda-shake_var(--duration-slow)_var(--ease-standard)] motion-reduce:data-invalid:animate-none [&_svg]:shrink-0 [&_svg]:text-icon-secondary group-data-disabled:[&_svg]:text-icon-disabled';

export const fieldText =
  'w-full min-w-0 bg-transparent text-primary outline-none placeholder:text-placeholder data-disabled:text-disabled data-disabled:placeholder:text-disabled';

/** Field heights and paddings, shared by Select, Native Select and the other pickers. */
export const fieldSizes: Record<InputSize, { box: string; inside: string; text: string; icon: string }> = {
  sm: { box: 'h-32 px-12', inside: 'h-56 px-12', text: 'text-p2', icon: '[&_svg]:size-16' },
  md: { box: 'h-40 px-12', inside: 'h-56 px-12', text: 'text-p2', icon: '[&_svg]:size-20' },
  lg: { box: 'h-48 px-16', inside: 'h-64 px-16', text: 'text-p1', icon: '[&_svg]:size-20' },
};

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
        variant !== 'underlined' && `${px} rounded-(--shape-input-container)`,
        h,
        s.icon,
        fieldVariants[variant],
        className,
      )}
    >
      {startContent}
      <div className="flex min-w-0 flex-1 flex-col">
        {insideLabel}
        <AriaInput {...props} className={`${fieldText} ${insideLabel ? 'h-24 text-p1' : s.text}`} />
      </div>
      {endContent}
    </Group>
  );
}
