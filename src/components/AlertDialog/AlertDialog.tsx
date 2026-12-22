import type { ReactNode } from 'react';
import { Heading, Text, type ModalOverlayProps } from 'react-aria-components';
import { Info, SealWarning, WarningCircle } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { Button } from '../Button/Button';
import { ModalContainer, ModalDialog, ModalFooter, ModalOverlay } from '../Modal/Modal';

export type AlertDialogStatus = 'default' | 'warning' | 'danger';

export interface AlertDialogProps extends Omit<ModalOverlayProps, 'children' | 'className' | 'isDismissable'> {
  /** Figma "Status". `danger` gets a danger action button and focuses Cancel first. */
  status?: AlertDialogStatus;
  /** Figma "Title": the question. */
  title: ReactNode;
  /** Figma "Description": what will happen. */
  children?: ReactNode;
  /** Figma "Icon": the status icon badge; `false` turns it off, a node replaces the icon. */
  icon?: ReactNode | false;
  cancelLabel?: string;
  /** Label of the action button; repeat the verb ("Delete card"). */
  confirmLabel: string;
  onCancel?: () => void;
  onConfirm?: () => void;
}

const tones: Record<AlertDialogStatus, { badge: string; icon: ReactNode }> = {
  default: { badge: 'bg-status-info-subtle text-status-info', icon: <Info /> },
  warning: { badge: 'bg-status-warning-subtle text-status-warning', icon: <WarningCircle /> },
  danger: { badge: 'bg-status-danger-subtle text-status-danger', icon: <SealWarning /> },
};

/** Figma Alert Dialog: a Modal without close icon or body slot. Open via `ModalTrigger` or `isOpen`. */
export function AlertDialog({
  status = 'default',
  title,
  children,
  icon,
  cancelLabel: cancelLabelProp,
  confirmLabel,
  onCancel,
  onConfirm,
  ...props
}: AlertDialogProps) {
  const t = useMessages();
  const cancelLabel = cancelLabelProp === undefined ? t('common.cancel') : cancelLabelProp;
  const tone = tones[status];
  return (
    <ModalOverlay {...props} isDismissable={false}>
      <ModalContainer size="sm" shape="rounded-(--shape-alert-dialog-container)">
        <ModalDialog role="alertdialog">
          {icon !== false && (
            <span
              aria-hidden
              className={`flex size-40 items-center justify-center rounded-full [&_svg]:size-20 ${tone.badge}`}
            >
              {icon ?? tone.icon}
            </span>
          )}
          <div className="flex flex-col gap-4 break-words">
            <Heading slot="title" className="font-heading text-h5 text-primary">
              {title}
            </Heading>
            {children && (
              <Text slot="description" className="text-p2 text-secondary">
                {children}
              </Text>
            )}
          </div>
          <ModalFooter>
            {/* Initial focus: Cancel when the action is destructive, otherwise the action. */}
            <Button slot="close" variant="secondary" autoFocus={status === 'danger'} onPress={onCancel}>
              {cancelLabel}
            </Button>
            <Button
              slot="close"
              variant={status === 'danger' ? 'danger' : 'primary'}
              autoFocus={status !== 'danger'}
              onPress={onConfirm}
            >
              {confirmLabel}
            </Button>
          </ModalFooter>
        </ModalDialog>
      </ModalContainer>
    </ModalOverlay>
  );
}
