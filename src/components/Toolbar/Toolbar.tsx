import {
  Toolbar as AriaToolbar,
  type ToolbarProps as AriaToolbarProps,
  composeRenderProps,
} from 'react-aria-components';
import { cx } from '../../utils/cx';

export type ToolbarVariant = 'plain' | 'surface' | 'floating';

export interface ToolbarProps extends AriaToolbarProps {
  /** `plain` sits on an existing background, `surface` is attached to an editor or table, `floating` hovers over content. */
  variant?: ToolbarVariant;
}

const variants: Record<ToolbarVariant, string> = {
  plain: '',
  surface: 'bg-secondary',
  floating: 'border border-secondary bg-primary shadow-2',
};

/** Groups controls into one tab stop with arrow-key navigation. Controls that do not fit go to the next row. Put Toggle Buttons, Icon Buttons, Separators, Selects... in `children`. */
export function Toolbar({ variant = 'plain', orientation = 'horizontal', className, ...props }: ToolbarProps) {
  return (
    <AriaToolbar
      {...props}
      orientation={orientation}
      data-surface={variant === 'plain' ? undefined : variant === 'surface' ? 'secondary' : 'primary'}
      className={composeRenderProps(className, (cn) =>
        cx(
          'inline-flex flex-wrap items-center gap-4 p-4 [--hit-reach-y:4px] rounded-(--shape-toolbar-container) [--radius-outer:var(--shape-toolbar-container)] [--pad:4px] [&_button]:nested-radius',
          orientation === 'vertical' ? 'flex-col [--hit-y:0px]' : '[--hit-x:0px]',
          variants[variant],
          cn,
        ),
      )}
    />
  );
}
