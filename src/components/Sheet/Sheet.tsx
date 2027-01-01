import { useRef, useState, type PointerEvent, type ReactNode } from 'react';
import type { ModalOverlayProps } from 'react-aria-components';
import { useBottomBar } from '../../utils/bottomBar';
import { useMessages } from '../LocaleProvider/useMessages';
import {
  DescribedDialog,
  DialogBody,
  ModalContainer,
  ModalHeader,
  ModalOverlay,
  ModalTrigger,
  type ModalHeaderProps,
} from '../Modal/Modal';

export { ModalTrigger as SheetTrigger };

export type SheetVariant = 'attached' | 'inset';
export type SheetDetent = 'fit' | 'medium' | 'large';

const heights: Record<SheetDetent, string> = { fit: 'h-auto max-h-760', medium: 'h-440', large: 'h-760' };
const variants: Record<SheetVariant, { layout: string; shape: string }> = {
  attached: {
    layout: 'items-end justify-center overflow-hidden bg-scrim',
    shape: 'rounded-t-(--shape-sheet-container)',
  },
  inset: {
    layout: 'items-end justify-center overflow-hidden bg-scrim p-8',
    shape: 'rounded-(--shape-sheet-container)',
  },
};

const SWIPE = 60; // a drag this long closes the sheet or changes its height
const TAP_SLOP = 15; // a finger that moves less than this still taps, as in the browser

export interface SheetProps extends Omit<ModalOverlayProps, 'children' | 'className'> {
  /** Figma "Variant": attached (edge to edge) or inset (floating, 8 from the edges). */
  variant?: SheetVariant;
  /** Figma "Detent": fit (height of the content, up to 760), medium 440, large 760. The first one is the initial height; with two the user can move between them. */
  detents?: SheetDetent[];
  /** Figma "Handle": show the handle and allow dragging it (down closes). */
  isDraggable?: boolean;
  /** Accessible name when there is no `Sheet.Header`. */
  'aria-label'?: string;
  children?: ReactNode;
}

/** Figma Sheet: a bottom panel for mobile. Compose with `Sheet.Header`, `Sheet.Body`, `Sheet.Footer`; open via `SheetTrigger` or `isOpen`. */
export function Sheet({
  variant = 'attached',
  detents = ['medium'],
  isDraggable = true,
  children,
  'aria-label': ariaLabel,
  ...props
}: SheetProps) {
  const t = useMessages();
  const [step, setStep] = useState(0);
  const [drag, setDragState] = useState<{ from: number; dy: number } | null>(null);
  // The handlers read the drag from a ref: on a busy phone several pointer events arrive before React draws again, and the
  // state they would see is older than the finger.
  const dragRef = useRef<{ from: number; dy: number } | null>(null);
  const setDrag = (next: { from: number; dy: number } | null) => {
    dragRef.current = next;
    setDragState(next);
  };
  const dragged = useRef(false);
  const v = variants[variant];
  const last = detents.length - 1;
  const dragging = drag && drag.dy > 0;
  const grip = (close: () => void) => ({
    onPointerDown: (e: PointerEvent) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      setDrag({ from: e.clientY, dy: 0 });
    },
    onPointerMove: (e: PointerEvent) => {
      const drag = dragRef.current;
      if (drag) setDrag({ ...drag, dy: e.clientY - drag.from });
    },
    onPointerUp: () => {
      const drag = dragRef.current;
      if (!drag) return;
      if (drag.dy > SWIPE) step > 0 ? setStep(step - 1) : close();
      else if (drag.dy < -SWIPE && step < last) setStep(step + 1);
      setDrag(null);
      // After a drag with a mouse the browser also clicks the handle.
      dragged.current = Math.abs(drag.dy) > TAP_SLOP;
      setTimeout(() => {
        dragged.current = false;
      });
    },
    // The system took the gesture over, for example for a call.
    onPointerCancel: () => setDrag(null),
  });
  return (
    <ModalOverlay isDismissable {...props} layout={v.layout}>
      <ModalContainer
        size="none"
        shape={v.shape}
        motion="transition-[opacity,translate,height] duration-[var(--duration-slower),var(--duration-slower),var(--duration-medium)] ease-enter motion-reduce:duration-(--duration-fast) data-exiting:duration-(--duration-medium) data-exiting:ease-exit data-entering:opacity-0 data-exiting:opacity-0 motion-safe:data-entering:translate-y-full motion-safe:data-exiting:translate-y-full motion-reduce:transition-[opacity]"
        className={`max-w-768 ${heights[detents[step]]}`}
        style={dragging ? { translate: `0 ${drag.dy}px`, transition: 'none' } : undefined}
      >
        <DescribedDialog aria-label={ariaLabel} className="flex min-h-0 flex-1 flex-col outline-none">
          {({ close }) => (
            <>
              {isDraggable &&
                (last > 0 ? (
                  <button
                    type="button"
                    aria-label={t(step < last ? 'common.expand' : 'common.collapse')}
                    onClick={() => !dragged.current && setStep(step < last ? step + 1 : step - 1)}
                    {...grip(close)}
                    className="hit-area z-1 focus-visible:focus-ring touch-none mx-auto rounded-full flex shrink-0 items-center pt-8 pb-12 -mb-4 outline-none"
                  >
                    <span className="h-0 w-36 rounded-full border-t-4 border-strong" />
                  </button>
                ) : (
                  <span aria-hidden {...grip(close)} className="touch-none mx-auto flex shrink-0 py-8">
                    <span className="h-0 w-36 rounded-full border-t-4 border-strong" />
                  </span>
                ))}
              {children}
            </>
          )}
        </DescribedDialog>
      </ModalContainer>
    </ModalOverlay>
  );
}

/** Figma "Title" and close. The close circle ends where the content does, 24 from the edge. Same props as `ModalHeader` (`hideCloseButton` is Figma "Close"). */
Sheet.Header = function SheetHeader(props: ModalHeaderProps) {
  return (
    <div className="pt-12 pr-32 pb-24 pl-24">
      <ModalHeader
        closeClassName="rounded-full bg-secondary dark:bg-tertiary data-hovered:bg-tertiary! data-pressed:bg-tertiary! dark:data-hovered:bg-strong! dark:data-pressed:bg-strong!"
        {...props}
      />
    </div>
  );
};

/** Figma "Slot". */
Sheet.Body = function SheetBody({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <DialogBody
      boxClassName="flex-1"
      className={`flex-1 px-24 pb-24 [:where(:first-child>&)]:pt-24 ${className ?? ''}`}
    >
      {children}
    </DialogBody>
  );
};

/** Figma "Footer": one full-width primary button; bottom 36 for the home indicator. A second button goes 8 px apart. */
Sheet.Footer = function SheetFooter({ children, className }: { children?: ReactNode; className?: string }) {
  const bar = useBottomBar<HTMLDivElement>();
  return (
    <div ref={bar} className={`flex flex-col gap-8 px-24 pb-36 [&>*]:w-full ${className ?? ''}`}>
      {children}
    </div>
  );
};
