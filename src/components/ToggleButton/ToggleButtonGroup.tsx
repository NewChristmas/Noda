import {
  ToggleButtonGroup as AriaToggleButtonGroup,
  type ToggleButtonGroupProps as AriaToggleButtonGroupProps,
  composeRenderProps,
} from 'react-aria-components';
import { ToggleGroupContext, type ToggleButtonSize, type ToggleButtonVariant } from './ToggleButton';
import { cx } from '../../utils/cx';

export interface ToggleButtonGroupProps extends AriaToggleButtonGroupProps {
  /** Figma "Attached": ghost toggles inside one bordered container (true) or spaced outline toggles (false). */
  isAttached?: boolean;
  /** Default variant for the buttons inside. Defaults to `ghost` when attached, `outline` when spaced. */
  variant?: ToggleButtonVariant;
  /** Default size for the buttons inside. */
  size?: ToggleButtonSize;
}

// The container carries the border and radius; inner buttons are square, the first and last follow the container corners.
const attached = {
  horizontal:
    '[--hit-x:0px] border border-strong [--r:var(--shape-toggle-button-group-container)] rounded-(--r) [&>*]:rounded-none [&>:first-child]:rounded-s-(--r) [&>:last-child]:rounded-e-(--r)',
  vertical:
    'flex-col [--hit-y:0px] border border-strong [--r:var(--shape-toggle-button-group-container)] rounded-(--r) [&>*]:rounded-none [&>:first-child]:rounded-t-(--r) [&>:last-child]:rounded-b-(--r)',
};

export function ToggleButtonGroup({
  isAttached = true,
  variant,
  size,
  orientation = 'horizontal',
  className,
  ...props
}: ToggleButtonGroupProps) {
  return (
    <ToggleGroupContext value={{ variant: variant ?? (isAttached ? 'ghost' : 'outline'), size }}>
      <AriaToggleButtonGroup
        {...props}
        orientation={orientation}
        className={composeRenderProps(className, (cn) =>
          cx(
            'inline-flex',
            isAttached ? attached[orientation] : `gap-8 ${orientation === 'vertical' ? 'flex-col' : ''}`,
            cn,
          ),
        )}
      />
    </ToggleGroupContext>
  );
}
