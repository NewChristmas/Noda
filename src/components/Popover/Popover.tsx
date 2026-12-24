import type { ReactNode } from 'react';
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

/**
 * The popover surface without any dialog semantics: bg/primary (no stroke), shape token, Elevation/Level 3, arrow, motion.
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
  const arrow = showArrow ?? placement !== 'none';
  return (
    <AriaPopover
      data-surface="overlay"
      {...props}
      placement={placement === 'none' ? 'bottom' : placement}
      offset={offset ?? (arrow ? 12 : 8)}
      className={composeRenderProps(className, (cn) =>
        cx(
          'box-content max-w-[min(360px,calc(100vw-24px))] rounded-(--shape-popover-body) bg-overlay text-primary shadow-3 outline-none dark:shadow-[0_0_0_1px_var(--border-color-secondary),var(--shadow-3)]',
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
                // The arrow points away from the surface; left/right need a 6 x 12 box (a rotated 12 x 6 one leaves a 12 x 6 layout box and drifts off the edge).
                const horizontal = side === 'left' || side === 'right';
                const d = {
                  top: 'M0 0 L6 6 L12 0',
                  bottom: 'M0 6 L6 0 L12 6',
                  left: 'M0 0 L6 6 L0 12',
                  right: 'M6 0 L0 6 L6 12',
                }[side === 'center' || !side ? 'bottom' : side];
                return (
                  <svg
                    viewBox={horizontal ? '0 0 6 12' : '0 0 12 6'}
                    width={horizontal ? 6 : 12}
                    height={horizontal ? 12 : 6}
                    // In dark the surface has a hairline: the arrow continues it on its two sides and overlaps the surface by 1 px, so the joint has no line.
                    className="block overflow-visible fill-(--background-color-overlay) dark:stroke-(--border-color-secondary) dark:[stroke-width:1px]"
                    style={{
                      translate: { top: '0 -1px', bottom: '0 1px', left: '-1px 0', right: '1px 0' }[
                        side === 'center' || !side ? 'bottom' : side
                      ],
                    }}
                  >
                    <path d={d} />
                  </svg>
                );
              }}
            </OverlayArrow>
          )}
          {/* React Aria caps the popover's height to the free space; the content scrolls inside instead of spilling out.
              box-content on the surface makes `inherit` exactly the space inside its border. The arrow stays outside the scroller. */}
          <div className="max-h-[inherit] overflow-auto rounded-[inherit]">{kids}</div>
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
        className="flex w-280 max-w-full flex-col gap-12 p-16 outline-none"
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
