import { composeRenderProps, Group, type GroupProps } from 'react-aria-components';
import { cx } from '../../utils/cx';

export interface ButtonGroupProps extends Omit<GroupProps, 'children'> {
  /** Figma "Attached": one shape with merged borders (true) or spaced buttons (false). */
  isAttached?: boolean;
  orientation?: 'horizontal' | 'vertical';
  /** Figma "Slot": Button instances. Needs an `aria-label` on the group. */
  children?: React.ReactNode;
}

// Attached: inner buttons are square and overlap by 1px so borders merge; the focused one is raised so its ring stays visible.
const attached = {
  horizontal: '[&>*+*]:-ms-1 [&>*]:rounded-none [&>:first-child]:rounded-s-(--r) [&>:last-child]:rounded-e-(--r)',
  vertical:
    'flex-col [&>*+*]:-mt-1 [&>*]:rounded-none [&>:first-child]:rounded-t-(--r) [&>:last-child]:rounded-b-(--r)',
};

export function ButtonGroup({ isAttached = true, orientation = 'horizontal', className, ...props }: ButtonGroupProps) {
  return (
    <Group
      role="group"
      {...props}
      className={composeRenderProps(className, (cn) =>
        cx(
          'inline-flex [--r:var(--shape-button-group-container)] [&>*]:relative [&>*]:data-focus-visible:z-10',
          isAttached ? attached[orientation] : `gap-8 ${orientation === 'vertical' ? 'flex-col' : ''}`,
          cn,
        ),
      )}
    />
  );
}
