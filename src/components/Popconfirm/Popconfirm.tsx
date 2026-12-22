import { useRef, type ReactNode } from 'react';
import { Dialog, Heading, Text } from 'react-aria-components';
import { Warning } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { Button, type ButtonVariant } from '../Button/Button';
import { PopoverSurface, PopoverTrigger, type PopoverPlacement } from '../Popover/Popover';

export interface PopconfirmProps {
  /** The trigger (a Button). */
  children: ReactNode;
  /** Figma "Placement". */
  placement?: Exclude<PopoverPlacement, 'none'>;
  /** Figma "Title": a short question. */
  title: ReactNode;
  /** Figma "Description" (off when omitted). */
  description?: ReactNode;
  /** Figma "Icon": `true` shows the warning icon, `false` hides it, a node replaces it. */
  icon?: ReactNode | boolean;
  /** Called by the Confirm button. */
  onConfirm?: () => void;
  /** Called by Cancel, Escape and an outside click. */
  onCancel?: () => void;
  confirmText?: string;
  cancelText?: string;
  /** Figma uses `danger`. */
  confirmVariant?: ButtonVariant;
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
}

/** A small confirmation next to its trigger: a non-modal `alertdialog`; Cancel has focus on open, Escape or an outside click cancels. */
export function Popconfirm({
  children,
  placement = 'top',
  title,
  description,
  icon = true,
  onConfirm,
  onCancel,
  confirmText: confirmTextProp,
  cancelText: cancelTextProp,
  confirmVariant = 'danger',
  onOpenChange,
  ...props
}: PopconfirmProps) {
  const t = useMessages();
  const confirmText = confirmTextProp === undefined ? t('popconfirm.confirm') : confirmTextProp;
  const cancelText = cancelTextProp === undefined ? t('common.cancel') : cancelTextProp;
  const confirmed = useRef(false);
  return (
    <PopoverTrigger
      {...props}
      onOpenChange={(open) => {
        if (open) confirmed.current = false;
        else if (!confirmed.current) onCancel?.();
        onOpenChange?.(open);
      }}
    >
      {children}
      <PopoverSurface placement={placement}>
        <Dialog role="alertdialog" className="flex w-240 max-w-full flex-col gap-12 p-16 outline-none">
          {({ close }) => (
            <>
              <div className="flex gap-8">
                {icon !== false && (
                  <span aria-hidden className="flex shrink-0 text-icon-status-warning [&_svg]:size-20">
                    {icon === true ? <Warning /> : icon}
                  </span>
                )}
                <div className="flex min-w-0 flex-col gap-4 break-words">
                  <Heading slot="title" className="font-heading text-h5 text-primary">
                    {title}
                  </Heading>
                  {description && (
                    <Text slot="description" className="text-p2 text-secondary">
                      {description}
                    </Text>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap justify-end gap-8">
                <Button slot="close" autoFocus variant="ghost" size="sm">
                  {cancelText}
                </Button>
                <Button
                  variant={confirmVariant}
                  size="sm"
                  onPress={() => {
                    confirmed.current = true;
                    onConfirm?.();
                    close();
                  }}
                >
                  {confirmText}
                </Button>
              </div>
            </>
          )}
        </Dialog>
      </PopoverSurface>
    </PopoverTrigger>
  );
}
