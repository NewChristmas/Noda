import type { ReactNode } from 'react';
import { Toolbar, type ToolbarProps } from 'react-aria-components';
import { useMessages } from '../LocaleProvider/useMessages';
import { CloseButton } from '../CloseButton/CloseButton';
import { cx } from '../../utils/cx';

export type ActionBarVariant = 'default' | 'inverse';

export interface ActionBarProps extends Omit<ToolbarProps, 'children'> {
  variant?: ActionBarVariant;
  /** Number of selected items, shown as "N selected". */
  selectedCount: number;
  /** Figma "Actions": Buttons sm with icons; Delete uses `danger-soft` (on `inverse` it renders as a red ghost). */
  children?: ReactNode;
  /** Called by the clear button; the button is hidden without it. */
  onClear?: () => void;
  /** Figma "Attached": false is a floating pill, true is a full-width bar that sits on an edge. */
  isAttached?: boolean;
}

// Inverse: action labels switch to text/inverse; Delete (danger-soft) drops its pale fill and turns red for a dark surface, as in Figma.
const variants: Record<ActionBarVariant, string> = {
  default: 'bg-overlay text-primary border-secondary',
  inverse:
    'bg-inverse text-inverse [&_button:not(.bg-status-danger-subtle)]:text-inverse [&_button.bg-status-danger-subtle]:bg-transparent [&_button.bg-status-danger-subtle]:text-status-inverse-danger',
};

export function ActionBar({
  variant = 'default',
  selectedCount,
  children,
  onClear,
  isAttached = false,
  className,
  ...props
}: ActionBarProps) {
  const t = useMessages();
  const isDefault = variant === 'default';
  return (
    <Toolbar
      aria-label={t('actionBar.label')}
      aria-live="polite"
      {...props}
      className={cx(
        'flex flex-wrap items-center gap-4 py-8 pr-8 pl-16 [--pad:8px] [--radius-outer:var(--shape-action-bar-container)] [&_button]:nested-radius',
        variants[variant],
        isAttached
          ? `w-full rounded-b-(--shape-action-bar-container) ${isDefault ? 'border' : ''}`
          : `inline-flex max-w-full rounded-(--shape-action-bar-container) shadow-3 ${isDefault ? 'border' : ''}`,
        typeof className === 'string' ? className : '',
      )}
    >
      <span className="text-p2 font-medium">{t('common.selectedCount', { count: selectedCount })}</span>
      {onClear && (
        <CloseButton
          size="sm"
          aria-label={t('actionBar.clear')}
          onPress={onClear}
          className={isDefault ? '' : 'text-icon-secondary'}
        />
      )}
      {isAttached && <span className="flex-1" aria-hidden />}
      <span
        role="separator"
        aria-orientation="vertical"
        className={`h-20 w-1 ${isDefault ? 'bg-(--border-color-secondary)' : 'bg-current text-icon-secondary'}`}
      />
      {children}
    </Toolbar>
  );
}
