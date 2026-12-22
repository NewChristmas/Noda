import type { HTMLAttributes, ReactNode } from 'react';
import { CheckCircle, Info, Warning, WarningCircle } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { CloseButton } from '../CloseButton/CloseButton';

export type AlertColor = 'default' | 'accent' | 'success' | 'warning' | 'danger';
export type AlertVariant = 'soft' | 'outline' | 'solid';
export type AlertSize = 'md' | 'sm';

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Figma "Status": sets the color and the icon. */
  color?: AlertColor;
  variant?: AlertVariant;
  size?: AlertSize;
  title?: ReactNode;
  description?: ReactNode;
  /** Figma "Actions": buttons shown under the text (inline in `sm`). */
  endContent?: ReactNode;
  isClosable?: boolean;
  onClose?: () => void;
  /** Figma "Icon" off. */
  hideIcon?: boolean;
}

const icons = { default: Info, accent: Info, success: CheckCircle, warning: Warning, danger: WarningCircle };

const surfaces: Record<AlertVariant, Record<AlertColor, string>> = {
  soft: {
    default: 'bg-secondary',
    accent: 'bg-status-info-subtle',
    success: 'bg-status-success-subtle',
    warning: 'bg-status-warning-subtle',
    danger: 'bg-status-danger-subtle',
  },
  outline: {
    default: 'border border-primary bg-primary',
    accent: 'border border-status-info bg-primary',
    success: 'border border-status-success bg-primary',
    warning: 'border border-status-warning bg-primary',
    danger: 'border border-status-danger bg-primary',
  },
  solid: {
    default: 'bg-inverse text-inverse',
    accent: 'bg-status-info text-on-color',
    success: 'bg-status-success text-on-color',
    warning: 'bg-status-warning text-on-warning',
    danger: 'bg-status-danger text-on-color',
  },
};

const iconColors: Record<AlertColor, string> = {
  default: 'text-icon-secondary',
  accent: 'text-icon-status-info',
  success: 'text-icon-status-success',
  warning: 'text-icon-status-warning',
  danger: 'text-icon-status-danger',
};

const sizes: Record<AlertSize, { root: string; icon: string; title: string; text: string }> = {
  md: {
    root: 'gap-12 p-16 rounded-(--shape-alert-container-md)',
    icon: 'size-20',
    title: 'text-p2 font-medium',
    text: 'text-p2',
  },
  sm: {
    root: 'items-center gap-8 px-12 py-8 rounded-(--shape-alert-container-sm)',
    icon: 'size-16',
    title: 'text-p3 font-medium',
    text: 'text-p3',
  },
};

export function Alert({
  color = 'default',
  variant = 'soft',
  size = 'md',
  title,
  description,
  endContent,
  isClosable,
  onClose,
  hideIcon,
  role,
  className = '',
  ...props
}: AlertProps) {
  const t = useMessages();
  const Icon = icons[color];
  const s = sizes[size];
  const solid = variant === 'solid';
  const sm = size === 'sm';
  return (
    <div
      {...props}
      // Danger and warning interrupt; the rest is polite. Pass role="none" for an alert that is present on load.
      role={role === 'none' ? undefined : (role ?? (color === 'danger' || color === 'warning' ? 'alert' : 'status'))}
      className={`flex w-full enter-rise ${s.root} ${surfaces[variant][color]} ${className}`}
    >
      {!hideIcon && <Icon aria-hidden className={`shrink-0 ${s.icon} ${solid ? '' : iconColors[color]}`} />}
      <div className={`flex min-w-0 flex-1 ${sm ? 'items-center gap-4' : 'flex-col gap-4'}`}>
        {title && <div className={`${s.title} ${solid ? '' : 'text-primary'} ${sm ? 'shrink-0' : ''}`}>{title}</div>}
        {description && (
          <div className={`${s.text} ${solid ? '' : 'text-secondary'} ${sm ? 'truncate' : ''}`}>{description}</div>
        )}
        {endContent && !sm && <div className="flex gap-8 pt-8">{endContent}</div>}
      </div>
      {endContent && sm && <div className="flex shrink-0 gap-8">{endContent}</div>}
      {isClosable && (
        <CloseButton
          size="sm"
          aria-label={t('alert.dismiss')}
          onPress={onClose}
          className={solid ? 'text-current' : ''}
        />
      )}
    </div>
  );
}
