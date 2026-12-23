import { useMemo, type ReactElement, type ReactNode } from 'react';
import { useReducedMotion, type Transition } from 'motion/react';
import {
  Tooltip as TooltipRoot,
  TooltipArrow,
  TooltipContent,
  TooltipProvider as TooltipProviderRoot,
  TooltipTrigger,
  type TooltipProviderProps as TooltipProviderRootProps,
} from '@animate-ui/react/primitives/tooltip';
import { toMs } from '../../utils/toMs';

// One shared popup per provider (Animate UI): it grows in, glides between triggers and swaps its content.
export type TooltipProviderProps = TooltipProviderRootProps;

/** Motion preset Tooltip (Figma `Motion/Tooltip`), read from the motion tokens: medium · enter; reduced: fast · linear. */
function tooltipTransition(reduce: boolean | null): Transition {
  if (typeof document === 'undefined') return { duration: 0.2 };
  const css = getComputedStyle(document.documentElement);
  const curve = css
    .getPropertyValue(reduce ? '--ease-linear' : '--ease-enter')
    .match(/[\d.]+/g)
    ?.map(Number);
  const ease = curve?.length === 4 ? (curve as [number, number, number, number]) : 'linear';
  const duration = css.getPropertyValue(reduce ? '--duration-fast' : '--duration-medium');
  return { type: 'tween', duration: toMs(duration) / 1000 || (reduce ? 0.1 : 0.2), ease };
}

/** Put once near the app root. Tooltips inside it share one popup that moves from trigger to trigger. */
export function TooltipProvider({ openDelay = 500, closeDelay = 300, ...props }: TooltipProviderProps) {
  const reduce = useReducedMotion();
  const transition = useMemo(() => tooltipTransition(reduce), [reduce]);
  return <TooltipProviderRoot openDelay={openDelay} closeDelay={closeDelay} transition={transition} {...props} />;
}

export type TooltipColor =
  'default' | 'blue' | 'teal' | 'green' | 'lime' | 'yellow' | 'orange' | 'red' | 'magenta' | 'purple' | 'indigo';
export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipProps {
  /** The trigger: one focusable element (e.g. a Button) that accepts a ref and mouse/focus handlers. */
  children: ReactElement;
  content: ReactNode;
  shortcut?: ReactNode;
  color?: TooltipColor;
  placement?: TooltipPlacement;
  /** Gap between trigger and tooltip, px. */
  offset?: number;
  /** Arrow pointing at the trigger (Figma: Arrow). */
  showArrow?: boolean;
  className?: string;
}

const colors: Record<TooltipColor, string> = {
  default: 'bg-inverse text-inverse [--tip:var(--background-color-inverse)]',
  blue: 'bg-accent-blue-500 text-on-color [--tip:var(--color-accent-blue-500)]',
  teal: 'bg-accent-teal-500 text-on-color [--tip:var(--color-accent-teal-500)]',
  green: 'bg-accent-green-500 text-on-color [--tip:var(--color-accent-green-500)]',
  lime: 'bg-accent-lime-500 text-on-color [--tip:var(--color-accent-lime-500)]',
  yellow: 'bg-accent-yellow-500 text-on-color [--tip:var(--color-accent-yellow-500)]',
  orange: 'bg-accent-orange-500 text-on-color [--tip:var(--color-accent-orange-500)]',
  red: 'bg-accent-red-500 text-on-color [--tip:var(--color-accent-red-500)]',
  magenta: 'bg-accent-magenta-500 text-on-color [--tip:var(--color-accent-magenta-500)]',
  purple: 'bg-accent-purple-500 text-on-color [--tip:var(--color-accent-purple-500)]',
  indigo: 'bg-accent-indigo-500 text-on-color [--tip:var(--color-accent-indigo-500)]',
};

export function Tooltip({
  children,
  content,
  shortcut,
  color = 'default',
  placement = 'top',
  offset = 8,
  showArrow = true,
  className,
}: TooltipProps) {
  return (
    <TooltipRoot side={placement} sideOffset={offset}>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent
        className={`z-50 flex items-center gap-8 max-w-240 rounded-(--shape-tooltip-body) px-8 py-4 text-p3 shadow-2 ${colors[color]} ${className ?? ''}`}
      >
        {showArrow && <TooltipArrow width={12} height={4} tipRadius={2} className="fill-(--tip)" />}
        {content}
        {shortcut && <span className="opacity-70">{shortcut}</span>}
      </TooltipContent>
    </TooltipRoot>
  );
}
