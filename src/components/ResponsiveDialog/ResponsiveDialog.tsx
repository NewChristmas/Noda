import { useSyncExternalStore, type ReactNode } from 'react';
import type { ModalOverlayProps } from 'react-aria-components';
import { Drawer, DrawerBody, DrawerFooter, DrawerHeader } from '../Drawer/Drawer';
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
  /** Container on a desktop: `modal` for a short task, `drawer` on the right for details, filters or a form. On a phone both are a Sheet. */
  desktop?: 'modal' | 'drawer';
  /** Width on a desktop. Modal: `sm` 400 for one field or a code, `md` 560, `lg` 720. Drawer: `sm` 320, `md` 400, `lg` 560. */
  size?: ModalSize;
  children?: ReactNode;
  /** Buttons, primary last. On a phone they stack full width at the bottom of the sheet. */
  footer?: ReactNode;
}

/**
 * Figma Responsive Dialog pattern: one content, two containers. On a desktop a Modal or, with `desktop="drawer"`, a Drawer on the right; on a phone
 * a Sheet attached with `Detent = fit`. Use the Modal for short tasks (confirm, rename, pick one option), the Drawer for details of an item.
 */
export function ResponsiveDialog({
  title,
  description,
  desktop = 'modal',
  size = 'md',
  children,
  footer,
  ...props
}: ResponsiveDialogProps) {
  const isDesktop = useIsDesktop();
  if (isDesktop && desktop === 'drawer') {
    return (
      <Drawer size={size} {...props}>
        <DrawerHeader description={description}>{title}</DrawerHeader>
        <DrawerBody>{children}</DrawerBody>
        {footer && <DrawerFooter>{footer}</DrawerFooter>}
      </Drawer>
    );
  }
  if (isDesktop) {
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
