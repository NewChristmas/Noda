import { useSyncExternalStore, type ReactNode } from 'react';
import type { ModalOverlayProps } from 'react-aria-components';
import { Modal, ModalBody, ModalFooter, ModalHeader, type ModalSize } from '../Modal/Modal';
import { Sheet } from '../Sheet/Sheet';

// Sheets are for phones: a narrow screen with a touch pointer. A narrow desktop window (or a docs preview) keeps the desktop container.
const QUERY = '(min-width: 768px), (pointer: fine)';
const subscribe = (cb: () => void) => {
  const m = matchMedia(QUERY);
  m.addEventListener('change', cb);
  return () => m.removeEventListener('change', cb);
};
/** True from 768 px or with a mouse or trackpad; false on phones. Server render assumes desktop. */
export function useIsDesktop() {
  return useSyncExternalStore(
    subscribe,
    () => matchMedia(QUERY).matches,
    () => true,
  );
}

export interface ResponsiveDialogProps extends Omit<ModalOverlayProps, 'children' | 'className'> {
  /** Figma "Title". */
  title: ReactNode;
  description?: ReactNode;
  /** Width of the Modal from 768 px: `sm` 400 for one field or a code, `md` 560, `lg` 720. */
  size?: ModalSize;
  children?: ReactNode;
  /** Buttons, primary last. On a phone they stack full width at the bottom of the sheet. */
  footer?: ReactNode;
}

/**
 * Figma Responsive Dialog pattern: one content, two containers. From 768 px a Modal (`size`, md by default), below it a Sheet attached with
 * `Detent = fit`. Use it for short tasks that must work on both: confirm, rename, pick one option.
 */
export function ResponsiveDialog({
  title,
  description,
  size = 'md',
  children,
  footer,
  ...props
}: ResponsiveDialogProps) {
  const desktop = useIsDesktop();
  if (desktop) {
    return (
      <Modal size={size} {...props}>
        <ModalHeader description={description}>{title}</ModalHeader>
        <ModalBody>{children}</ModalBody>
        {footer && <ModalFooter>{footer}</ModalFooter>}
      </Modal>
    );
  }
  return (
    <Sheet variant="attached" detents={['fit']} {...props}>
      <Sheet.Header description={description}>{title}</Sheet.Header>
      <Sheet.Body>{children}</Sheet.Body>
      {footer && <Sheet.Footer className="flex-col-reverse!">{footer}</Sheet.Footer>}
    </Sheet>
  );
}
