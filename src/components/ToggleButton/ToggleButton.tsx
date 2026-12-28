import { createContext, useContext } from 'react';
import {
  ToggleButton as AriaToggleButton,
  type ToggleButtonProps as AriaToggleButtonProps,
  composeRenderProps,
} from 'react-aria-components';
import { cx } from '../../utils/cx';
import { iconInset } from '../../utils/iconInset';
import { ellipsis } from '../../utils/label';

export type ToggleButtonVariant = 'outline' | 'ghost';
export type ToggleButtonSize = 'sm' | 'md' | 'lg';

export interface ToggleButtonProps extends AriaToggleButtonProps {
  variant?: ToggleButtonVariant;
  size?: ToggleButtonSize;
  /** Figma "Content = icon": a square button with only an icon in `children`. Needs `aria-label`. */
  isIconOnly?: boolean;
}

/** Defaults set by ToggleButtonGroup for the buttons inside it. */
export const ToggleGroupContext = createContext<{ variant?: ToggleButtonVariant; size?: ToggleButtonSize }>({});

// Selected = soft brand fill + brand label/border; hover and pressed stack the state layers on top (also on the selected fill).
const variants: Record<ToggleButtonVariant, string> = {
  outline: 'border border-strong text-primary data-selected:border-accent',
  ghost: 'text-primary',
};

// Same heights, padding and icon sizes as Button (labelled) and IconButton (icon only).
const sizes: Record<ToggleButtonSize, { label: string; icon: string }> = {
  sm: {
    label: 'h-32 px-12 gap-4 text-p2 font-medium [&_svg]:shrink-0 [&_svg]:size-16',
    icon: 'size-32 [&_svg]:size-16',
  },
  md: {
    label: 'h-40 px-16 gap-8 text-p2 font-medium [&_svg]:shrink-0 [&_svg]:size-20',
    icon: 'size-40 [&_svg]:size-20',
  },
  lg: {
    label: 'h-48 px-20 gap-8 text-p1 font-medium [&_svg]:shrink-0 [&_svg]:size-20',
    icon: 'size-48 [&_svg]:size-24',
  },
};

export function ToggleButton({ variant, size, isIconOnly, className, children, ...props }: ToggleButtonProps) {
  const group = useContext(ToggleGroupContext);
  const v = variant ?? group.variant ?? 'outline';
  const s = size ?? group.size ?? 'md';
  return (
    <AriaToggleButton
      {...props}
      className={composeRenderProps(className, (cn) =>
        cx(
          'hit-area inline-flex max-w-full shrink-0 cursor-default items-center justify-center whitespace-nowrap rounded-(--shape-toggle-button-container) outline-none',
          'transition-[background-color,border-color,box-shadow,scale] duration-(--duration-fast) ease-standard press-scale',
          'data-hovered:state-hover data-pressed:state-pressed data-focus-visible:focus-ring',
          'data-selected:bg-fill-selected data-selected:forced-highlight data-selected:text-accent',
          'data-disabled:border-disabled data-disabled:data-selected:bg-state-disabled data-disabled:text-disabled',
          variants[v],
          isIconOnly ? sizes[s].icon : cx(sizes[s].label, iconInset[s]),
          cn,
        ),
      )}
    >
      {composeRenderProps(children, (kids) => ellipsis(kids))}
    </AriaToggleButton>
  );
}
