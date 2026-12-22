import type { ReactNode } from 'react';
import { PreviewTrigger, type PreviewTriggerProps } from 'react-aria-components';
import { useMessages } from '../LocaleProvider/useMessages';
import { PopoverSurface, type PopoverSurfaceProps } from '../Popover/Popover';

/**
 * Preview card on hover, focus or long press (React Aria PreviewTrigger; opens after `delay` ms, default 600, closes after `closeDelay`, default 200).
 * Put a focusable trigger (Link, Button) first and `HoverCard.Content` after it. Not a dialog, no focus trap; Escape closes.
 */
function HoverCardRoot(props: PreviewTriggerProps) {
  return <PreviewTrigger {...props} />;
}

export interface HoverCardContentProps extends Omit<PopoverSurfaceProps, 'children'> {
  children: ReactNode;
  /** Name of the card for screen readers. Default "Preview". */
  'aria-label'?: string;
}

/** Figma "Content": 320 wide, padding 16. `placement` is top, bottom, left or right; `showArrow` is Figma "Arrow". */
function Content({ children, placement = 'bottom', className, ...props }: HoverCardContentProps) {
  const t = useMessages();
  return (
    <PopoverSurface
      aria-label={t('hoverCard.label')}
      {...props}
      placement={placement}
      className={(r) =>
        `rounded-(--shape-hover-card-container)! ${typeof className === 'function' ? className(r) : (className ?? '')}`
      }
    >
      <div className="w-320 max-w-full p-16">{children}</div>
    </PopoverSurface>
  );
}

export const HoverCard = Object.assign(HoverCardRoot, { Content });
