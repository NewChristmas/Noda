import { useCallback, useRef, type ReactNode } from 'react';
import {
  Dialog as AriaDialog,
  DialogTrigger as PopoverTrigger,
  Heading,
  OverlayArrow,
  Popover as AriaPopover,
  composeRenderProps,
  type DialogProps,
  type PopoverProps as AriaPopoverProps,
} from 'react-aria-components';
import { CloseButton } from '../CloseButton/CloseButton';
import { ScrollBar } from '../Scroll/ScrollBar';
import { useMessages } from '../LocaleProvider/useMessages';
import { cx } from '../../utils/cx';

export { PopoverTrigger };

export type PopoverPlacement = 'bottom' | 'top' | 'left' | 'right' | 'none';

export interface PopoverSurfaceProps extends Omit<AriaPopoverProps, 'placement'> {
  /** Figma "Placement": the side of the trigger. `none` = bottom, without the arrow. Also any React Aria placement ("bottom start"). */
  placement?: PopoverPlacement | AriaPopoverProps['placement'];
  /** Arrow pointing at the trigger. Off for `placement="none"`. */
  showArrow?: boolean;
}

// Origin-aware enter/exit: scale + fade from the side facing the trigger.
const motion =
  'transition-[opacity,scale,translate] duration-(--duration-slow) ease-enter motion-reduce:transition-none data-exiting:duration-(--duration-fast) data-exiting:ease-exit ' +
  'data-entering:scale-95 data-entering:opacity-0 data-exiting:scale-95 data-exiting:opacity-0 ' +
  'data-[placement=bottom]:origin-top data-[placement=top]:origin-bottom data-[placement=left]:origin-right data-[placement=right]:origin-left';

// The arrow of a popover below its trigger, 24 x 8: it grows out of the surface in a curve and ends in a round tip.
// Its last pixel lies under the surface, so no gap shows at the joint.
const arrowPath = 'M0 7 C4.5 7 6.3 5.6 8.2 3.4 L9.9 1.4 C11 .1 13 .1 14.1 1.4 L15.8 3.4 C17.7 5.6 19.5 7 24 7 V8 H0 Z';
const arrowTurn = {
  bottom: undefined,
  top: 'rotate(180 12 4)',
  left: 'matrix(0 1 -1 0 8 0)',
  right: 'matrix(0 1 1 0 0 0)',
};

/**
 * The popover surface without any dialog semantics: bg/overlay (no stroke in either theme), shape token, Elevation/Level 3, arrow, motion.
 * Reuse it for Menu, Dropdown, Hover Card, Popconfirm: `<PopoverSurface><Menu/></PopoverSurface>`.
 */
export function PopoverSurface({
  placement = 'bottom',
  showArrow,
  offset,
  className,
  children,
  ...props
}: PopoverSurfaceProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const getScroller = useCallback(() => scroller.current, []);
  const arrow = showArrow ?? placement !== 'none';
  return (
    <AriaPopover
      data-surface="overlay"
      // Keeps the arrow off the rounded corners.
      arrowBoundaryOffset={arrow ? 20 : undefined}
      {...props}
      placement={placement === 'none' ? 'bottom' : placement}
      offset={offset ?? (arrow ? 12 : 8)}
      className={composeRenderProps(className, (cn) =>
        cx(
          'box-content max-w-[min(360px,calc(100vw-24px))] rounded-(--shape-popover-body) bg-overlay text-primary shadow-3 outline-none',
          motion,
          cn,
        ),
      )}
    >
      {composeRenderProps(children, (kids) => (
        <>
          {arrow && (
            <OverlayArrow className="block">
              {({ placement: side }) => {
                // Left and right need a box turned on its side: a rotated one would keep its old size and drift off the edge.
                const at = side === 'center' || !side ? 'bottom' : side;
                const turned = at === 'left' || at === 'right';
                return (
                  <svg
                    viewBox={turned ? '0 0 8 24' : '0 0 24 8'}
                    width={turned ? 8 : 24}
                    height={turned ? 24 : 8}
                    className="block overflow-visible fill-(--background-color-overlay)"
                    style={{ translate: { top: '0 -1px', bottom: '0 1px', left: '-1px 0', right: '1px 0' }[at] }}
                  >
                    <path d={arrowPath} transform={arrowTurn[at]} />
                  </svg>
                );
              }}
            </OverlayArrow>
          )}
          {/* React Aria caps the popover's height to the free space; the content scrolls inside instead of spilling out.
              box-content on the surface makes `inherit` exactly the space inside its border. The arrow stays outside the scroller.
              The bar runs in the padding of the content, so it takes no width from it. */}
          <div
            ref={scroller}
            className="max-h-[inherit] overflow-auto rounded-[inherit] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {kids}
          </div>
          <ScrollBar scroller={getScroller} orientation="vertical" inset={16} start={16} end={16} />
        </>
      ))}
    </AriaPopover>
  );
}

export interface PopoverProps extends PopoverSurfaceProps {
  /** Accessible name when there is no `Popover.Header` title. */
  'aria-label'?: string;
  /** Passed to the inner dialog (role, aria-labelledby, render function with `close`). */
  dialogProps?: Omit<DialogProps, 'children'>;
}

function PopoverRoot({
  children,
  dialogProps,
  'aria-label': ariaLabel,
  ...props
}: PopoverProps & { children?: DialogProps['children'] }) {
  return (
    <PopoverSurface {...props}>
      <AriaDialog
        aria-label={ariaLabel}
        {...dialogProps}
        className="flex w-280 max-w-full flex-col gap-12 p-16 break-words outline-none"
      >
        {children}
      </AriaDialog>
    </PopoverSurface>
  );
}

export interface PopoverHeaderProps {
  /** Figma "Title". */
  children: ReactNode;
  /** Figma "Close" off. */
  hideCloseButton?: boolean;
}

function Header({ children, hideCloseButton }: PopoverHeaderProps) {
  const t = useMessages();
  return (
    <div className="flex items-center justify-between gap-12">
      <Heading slot="title" className="min-w-0 break-words font-heading text-h5 text-primary">
        {children}
      </Heading>
      {!hideCloseButton && (
        <CloseButton slot="close" size="sm" aria-label={t('common.close')} className="-my-4 -mr-4" />
      )}
    </div>
  );
}

function Body({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={`text-p2 text-secondary ${className ?? ''}`}>{children}</div>;
}

function Footer({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap justify-end gap-8">{children}</div>;
}

/** Figma Popover: `<Popover placement>` with `Popover.Header`, `Popover.Body` and `Popover.Footer`; put it inside `<PopoverTrigger>` after the trigger. */
export const Popover = Object.assign(PopoverRoot, { Header, Body, Footer });
