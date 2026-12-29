import type { ReactNode } from 'react';
import {
  Label,
  Checkbox as AriaCheckbox,
  CheckboxGroup as AriaCheckboxGroup,
  composeRenderProps,
  type CheckboxGroupProps as AriaCheckboxGroupProps,
  type CheckboxProps as AriaCheckboxProps,
} from 'react-aria-components';
import { CheckboxIndicator } from '../Checkbox/Checkbox';
import { HelperText, type HelperTextProps } from '../HelperText/HelperText';
import { cx } from '../../utils/cx';

export type CheckboxButtonLayout = 'row' | 'card';

export interface CheckboxButtonProps extends AriaCheckboxProps {
  description?: ReactNode;
  /** Figma "Start icon": any icon element, e.g. `<CreditCard />`. */
  icon?: ReactNode;
  /** Figma "Layout": `row` (icon, text, control in a row) or `card` (icon cards, the icon sits above the text). */
  layout?: CheckboxButtonLayout;
  /** Figma "Indicator": set to `false` for no control (the border still shows the selection). */
  indicator?: boolean;
}

/** Card chrome from Figma. State priority: disabled > invalid > read-only > selected/focus > hover. */
const card =
  'group/cb relative flex cursor-default gap-12 rounded-(--shape-checkbox-button-container) border border-secondary bg-primary p-16 outline-none transition-[border-color,box-shadow,background-color] duration-(--duration-fast) ease-standard motion-reduce:transition-none ' +
  'not-data-selected:not-data-invalid:not-data-disabled:data-hovered:border-strong data-selected:border-accent data-selected:forced-mark data-selected:shadow-[inset_0_0_0_1px_var(--border-color-accent)] data-selected:bg-[color-mix(in_srgb,var(--background-color-accent)_10%,var(--background-color-primary))] ' +
  'data-invalid:border-status-danger data-invalid:data-selected:shadow-[inset_0_0_0_1px_var(--border-color-status-danger)] data-disabled:border-secondary data-disabled:bg-secondary data-disabled:shadow-none data-focus-visible:focus-ring data-invalid:data-focus-visible:focus-ring-danger ' +
  // Read-only: no fill and no accent; the chosen card keeps a thicker border.
  'data-readonly:not-data-disabled:not-data-invalid:border-secondary! data-readonly:not-data-disabled:bg-transparent! data-readonly:not-data-disabled:not-data-invalid:data-selected:border-strong! data-readonly:not-data-disabled:not-data-invalid:not-data-focus-visible:data-selected:shadow-[inset_0_0_0_1px_var(--border-color-strong)]!';

export function CheckboxButton({
  description,
  icon,
  layout = 'row',
  indicator = true,
  className,
  children,
  ...props
}: CheckboxButtonProps) {
  return (
    <AriaCheckbox
      {...props}
      className={composeRenderProps(className, (cn) => cx(card, layout === 'card' ? 'flex-col' : 'items-start', cn))}
    >
      {composeRenderProps(
        children,
        (kids, { isSelected, isIndeterminate, isHovered, isDisabled, isReadOnly, isInvalid }) => (
          <>
            {icon && (
              <span
                className={`flex h-24 shrink-0 items-center [&_svg]:size-20 ${isDisabled ? 'text-icon-disabled' : isSelected && !isReadOnly ? 'text-accent' : 'text-secondary'}`}
              >
                {icon}
              </span>
            )}
            <span
              className={`flex min-w-0 flex-1 flex-col break-words ${layout === 'card' && indicator && !icon ? 'pe-32' : ''} ${isDisabled ? 'text-disabled' : ''}`}
            >
              <span className={`text-p1 ${isDisabled ? '' : 'text-primary'}`}>{kids}</span>
              {description && <span className={`text-p2 ${isDisabled ? '' : 'text-secondary'}`}>{description}</span>}
            </span>
            {indicator && (
              <span className={layout === 'card' ? 'absolute right-16 top-16' : ''}>
                <CheckboxIndicator {...{ isSelected, isIndeterminate, isHovered, isDisabled, isReadOnly, isInvalid }} />
              </span>
            )}
          </>
        ),
      )}
    </AriaCheckbox>
  );
}

export interface CheckboxButtonGroupProps extends AriaCheckboxGroupProps {
  label?: ReactNode;
  description?: ReactNode;
  errorMessage?: HelperTextProps['children'];
  /** Figma "Group · Orientation" `vertical` / `horizontal`; the third value, `grid`, is `layout="grid"`. */
  layout?: 'grid';
  orientation?: 'vertical' | 'horizontal';
}

export function CheckboxButtonGroup({
  label,
  description,
  errorMessage,
  orientation = 'vertical',
  layout,
  className,
  children,
  ...props
}: CheckboxButtonGroupProps) {
  return (
    <AriaCheckboxGroup {...props} className={composeRenderProps(className, (cn) => cx('flex flex-col gap-8', cn))}>
      {composeRenderProps(children, (kids) => (
        <>
          {label && <Label className="text-p2 font-medium text-primary">{label}</Label>}
          <div
            className={
              layout === 'grid'
                ? 'grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-8'
                : `flex gap-8 ${orientation === 'vertical' ? 'flex-col' : 'flex-row [&>*]:flex-1'}`
            }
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
