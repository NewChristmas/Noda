import type { ReactNode } from 'react';
import type { ModalOverlayProps } from 'react-aria-components';
import {
  DescribedDialog,
  DialogBody,
  ModalContainer,
  ModalHeader,
  ModalOverlay,
  ModalTrigger,
  type ModalHeaderProps,
} from '../Modal/Modal';
import { useBottomBar } from '../../utils/bottomBar';

export { ModalTrigger as DrawerTrigger };

export type DrawerPlacement = 'right' | 'left';
export type DrawerSize = 'sm' | 'md' | 'lg';

// Floating panel: 16 from the viewport edges (rule 6), rounded on all corners. Radius capped at 32 px: larger curves eat into the content.
const place: Record<DrawerPlacement, { layout: string; from: string }> = {
  right: {
    layout: 'items-stretch justify-end overflow-hidden bg-scrim p-16',
    from: 'motion-safe:data-entering:translate-x-[calc(100%+16px)] motion-safe:data-exiting:translate-x-[calc(100%+16px)]',
  },
  left: {
    layout: 'items-stretch justify-start overflow-hidden bg-scrim p-16',
    from: 'motion-safe:data-entering:translate-x-[calc(-100%-16px)] motion-safe:data-exiting:translate-x-[calc(-100%-16px)]',
  },
};
const width: Record<DrawerSize, string> = { sm: 'max-w-320', md: 'max-w-400', lg: 'max-w-560' };

// Slide from the edge; under reduced motion only the opacity fades.
const slide =
  'transition-[opacity,translate] duration-(--duration-slower) ease-enter motion-reduce:duration-(--duration-fast) data-exiting:duration-(--duration-medium) data-exiting:ease-exit data-entering:opacity-0 data-exiting:opacity-0';

export interface DrawerProps extends Omit<ModalOverlayProps, 'children' | 'className'> {
  /** Figma "Placement": the side it slides in from. */
  placement?: DrawerPlacement;
  /** Figma "Size": width 320 / 400 / 560. */
  size?: DrawerSize;
  /** Classes for the container. */
  className?: string;
  /** Accessible name when there is no `DrawerHeader`. */
  'aria-label'?: string;
  children?: ReactNode;
}

/** Figma Drawer: a panel sliding in from an edge. Compose with `DrawerHeader`, `DrawerBody`, `DrawerFooter`. */
export function Drawer({
  placement = 'right',
  size = 'md',
  className,
  children,
  'aria-label': ariaLabel,
  ...props
}: DrawerProps) {
  const p = place[placement];
  return (
    <ModalOverlay isDismissable {...props} layout={p.layout}>
      <ModalContainer
        size="none"
        shape="rounded-[min(var(--shape-drawer-container),32px)]"
        motion={`${slide} ${p.from}`}
        className={`${width[size]} h-full ${className ?? ''}`}
      >
        <DescribedDialog aria-label={ariaLabel} className="flex min-h-0 flex-1 flex-col outline-none">
          {children}
        </DescribedDialog>
      </ModalContainer>
    </ModalOverlay>
  );
}

/** Figma "Title" · "Close". Same props as `ModalHeader`. */
export function DrawerHeader(props: ModalHeaderProps) {
  return (
    <div className="p-24">
      <ModalHeader {...props} />
    </div>
  );
}

/** Figma "Slot": any content; scrolls. */
export function DrawerBody({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <DialogBody
      boxClassName="flex-1"
      className={`flex-1 px-24 pb-24 [:where(:first-child>&)]:pt-24 ${className ?? ''}`}
    >
      {children}
    </DialogBody>
  );
}

/** Figma "Footer": border/secondary top line, up to two buttons. Long labels take a row each. */
export function DrawerFooter({ children }: { children?: ReactNode }) {
  const bar = useBottomBar<HTMLDivElement>();
  return (
    <div ref={bar} className="flex flex-wrap gap-8 border-t border-secondary px-24 py-16 [&>*]:max-w-full [&>*]:flex-1">
      {children}
    </div>
  );
}
