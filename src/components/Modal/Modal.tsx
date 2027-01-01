import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import {
  Dialog as AriaDialog,
  DialogTrigger as ModalTrigger,
  Heading,
  Modal as AriaModal,
  ModalOverlay as AriaModalOverlay,
  Text,
  composeRenderProps,
  type DialogProps,
  type ModalOverlayProps,
} from 'react-aria-components';
import { ScrollBar } from '../Scroll/ScrollBar';
import { useMessages } from '../LocaleProvider/useMessages';
import { CloseButton } from '../CloseButton/CloseButton';
import { cx } from '../../utils/cx';
import { useScrollStop } from '../../utils/useScrollStop';

export { ModalTrigger };

export type ModalSize = 'sm' | 'md' | 'lg';

// Additive hooks for Alert Dialog, Drawer, Sheet and Command: `layout` (overlay alignment, scrim, padding), and on the container `shape`, `motion` and size 'none'.

/** Enter/exit fade + scale for a floating container. Reuse in Alert Dialog; Drawer and Sheet swap the transform. `--modal-enter` on the overlay shortens the entrance (Command, Image Viewer). */
export const modalMotion =
  'transition-[opacity,scale,translate] duration-[var(--modal-enter,var(--duration-slower))] ease-enter motion-reduce:transition-none data-exiting:duration-(--duration-medium) data-exiting:ease-exit ' +
  'data-entering:scale-95 data-entering:opacity-0 data-exiting:scale-95 data-exiting:opacity-0';

/** Scrim (bg/scrim) + fade, centered; RAC provides focus trap, inert page, scroll lock and Esc. Wrap any container in it. */
export function ModalOverlay({
  className,
  layout = 'items-center justify-center bg-scrim p-16',
  ...props
}: ModalOverlayProps & { layout?: string }) {
  return (
    <AriaModalOverlay
      {...props}
      className={composeRenderProps(className, (cn) =>
        cx(
          'z-dialog fixed top-0 left-0 flex h-(--visual-viewport-height) w-full overflow-y-auto',
          layout,
          'transition-opacity duration-[var(--modal-enter,var(--duration-slower))] ease-enter motion-reduce:transition-none data-entering:opacity-0 data-exiting:opacity-0 data-exiting:duration-(--duration-medium) data-exiting:ease-exit',
          cn,
        ),
      )}
    />
  );
}

const sizes: Record<ModalSize, string> = { sm: 'max-w-400', md: 'max-w-560', lg: 'max-w-720' };

export interface ModalContainerProps extends Omit<React.ComponentProps<typeof AriaModal>, 'children'> {
  /** Figma "Size": sm 400, md 560, lg 720. */
  size?: ModalSize | 'none';
  /** Radius classes; defaults to the modal shape token. */
  shape?: string;
  /** Enter/exit classes; defaults to `modalMotion`. */
  motion?: string;
  children?: ReactNode;
}

/** The dialog surface: bg/primary, shape token, Elevation/Level 4, motion. Goes inside `ModalOverlay`. */
export function ModalContainer({
  size = 'md',
  shape = 'rounded-(--shape-modal-container)',
  motion = modalMotion,
  className,
  ...props
}: ModalContainerProps) {
  return (
    <AriaModal
      data-surface="overlay"
      {...props}
      className={composeRenderProps(className, (cn) =>
        cx(
          'flex max-h-full w-full flex-col overflow-hidden bg-overlay text-primary shadow-4 outline-none',
          'short-screen:overflow-y-auto short-screen:[&>*]:flex-none',
          shape,
          motion,
          size === 'none' ? '' : sizes[size],
          cn,
        ),
      )}
    />
  );
}

const DescribeContext = createContext<(id: string | undefined) => void>(() => {});

/** React Aria's dialog, described by the `description` of the header inside. React Aria links it only for `alertdialog`. */
export function DescribedDialog(props: DialogProps) {
  const [id, setId] = useState<string>();
  return (
    <DescribeContext.Provider value={setId}>
      <AriaDialog aria-describedby={id} {...props} />
    </DescribeContext.Provider>
  );
}

/** Content wrapper: 24 around and 24 between the header, the body and the footer. Pass `role="alertdialog"` for Alert Dialog. */
export function ModalDialog({ className, ...props }: DialogProps) {
  return <DescribedDialog {...props} className={`flex min-h-0 flex-col gap-24 p-24 outline-none ${className ?? ''}`} />;
}

export interface ModalHeaderProps {
  /** Figma "Title". */
  children: ReactNode;
  /** Figma "Description" (on when provided). */
  description?: ReactNode;
  /** Figma "Close" off. */
  hideCloseButton?: boolean;
  /** Extra classes for the close button. */
  closeClassName?: string;
}

export function ModalHeader({ children, description, hideCloseButton, closeClassName = '' }: ModalHeaderProps) {
  const t = useMessages();
  const id = useId();
  const describe = useContext(DescribeContext);
  const hasDescription = Boolean(description);
  useEffect(() => {
    if (!hasDescription) return;
    describe(id);
    return () => describe(undefined);
  }, [describe, id, hasDescription]);
  return (
    <div className="-mr-8 flex items-start justify-between gap-16">
      <div className="flex min-w-0 flex-col gap-4 break-words">
        <Heading slot="title" className="font-heading text-h5 text-primary">
          {children}
        </Heading>
        {description && (
          <Text slot="description" id={id} className="text-p2 text-secondary">
            {description}
          </Text>
        )}
      </div>
      {!hideCloseButton && (
        <CloseButton slot="close" aria-label={t('common.close')} className={`-my-4 ${closeClassName}`} />
      )}
    </div>
  );
}

/** The scrolling part of a dialog. The scrollbar runs down the middle of the 24 px beside the content and takes no width from it. */
export function DialogBody({
  children,
  className = '',
  boxClassName = '',
  barClassName,
}: {
  children?: ReactNode;
  className?: string;
  /** Classes for the box around the scroller. */
  boxClassName?: string;
  barClassName?: string;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const getScroller = useCallback(() => scroller.current, []);
  const tabIndex = useScrollStop(scroller);
  return (
    <div className={`relative flex min-h-0 flex-col short-screen:shrink-0 ${boxClassName}`}>
      <div
        ref={scroller}
        tabIndex={tabIndex}
        className={`min-h-0 overflow-y-auto text-p2 break-words text-secondary outline-none focus-visible:focus-ring-inset [scrollbar-width:none] short-screen:shrink-0 short-screen:overflow-visible [&::-webkit-scrollbar]:hidden ${className}`}
      >
        {children}
      </div>
      <ScrollBar scroller={getScroller} orientation="vertical" inset={24} className={barClassName} />
    </div>
  );
}

export function ModalBody({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <DialogBody className={className} barClassName="-me-24">
      {children}
    </DialogBody>
  );
}

export interface ModalFooterProps {
  /** Figma "Extra action": a ghost button on the left. */
  extra?: ReactNode;
  /** The two exposed buttons, primary last. */
  children?: ReactNode;
}

export function ModalFooter({ extra, children }: ModalFooterProps) {
  return (
    <div className="flex flex-wrap items-center gap-8">
      {extra}
      <div className="ml-auto flex max-w-full flex-wrap justify-end gap-8">{children}</div>
    </div>
  );
}

export interface ModalProps extends Omit<ModalOverlayProps, 'children' | 'className'> {
  size?: ModalSize;
  /** Classes for the container. */
  className?: string;
  /** Accessible name when there is no `ModalHeader`. */
  'aria-label'?: string;
  children?: DialogProps['children'];
}

/** Figma Modal: scrim + container + dialog. Compose with `ModalHeader`, `ModalBody`, `ModalFooter`; open via `<ModalTrigger>` or `isOpen`. */
export function Modal({
  size,
  className,
  children,
  'aria-label': ariaLabel,
  isDismissable = true,
  ...props
}: ModalProps) {
  return (
    <ModalOverlay isDismissable={isDismissable} {...props}>
      <ModalContainer size={size} className={className}>
        <ModalDialog aria-label={ariaLabel}>{children}</ModalDialog>
      </ModalContainer>
    </ModalOverlay>
  );
}
