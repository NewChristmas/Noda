import type { ReactNode } from 'react';
import { CheckCircle, WarningCircle } from 'lucevias';
import { FieldError as AriaFieldError, Text, type FieldErrorProps } from 'react-aria-components';
import { cx } from '../../utils/cx';

export type HelperTextType = 'description' | 'error' | 'success';
export type HelperTextSize = 'sm' | 'md';

export interface HelperTextProps {
  type?: HelperTextType;
  size?: HelperTextSize;
  icon?: ReactNode;
  className?: string;
  /** For `error`, accepts the same function form as FieldError and renders only while the field is invalid. */
  children?: FieldErrorProps['children'];
}

const types: Record<HelperTextType, string> = {
  description: 'text-secondary',
  error: 'text-status-danger',
  success: 'text-status-success',
};
const sizes: Record<HelperTextSize, string> = {
  sm: 'text-p3 [&_svg]:shrink-0 [&_svg]:size-16',
  md: 'text-p2 [&_svg]:shrink-0 [&_svg]:size-16',
};

// Error and success always show an icon so the meaning does not depend on colour.
const icons: Record<'error' | 'success', ReactNode> = {
  error: <WarningCircle aria-hidden className="text-icon-status-danger" />,
  success: <CheckCircle aria-hidden className="text-icon-status-success" />,
};

/** The line under a field: a hint, an error or a success message. Text Field and other fields render it themselves. */
export function HelperText({ type = 'description', size = 'md', icon, className, children }: HelperTextProps) {
  // Rule 4: an error replaces the description. The error element carries `helper-error`; a description followed by one hides.
  const cn = cx(
    'flex items-center gap-4 wrap-anywhere',
    types[type],
    sizes[size],
    type === 'error' ? 'helper-error enter-rise' : '[&:has(~.helper-error)]:hidden',
    className,
  );
  const lead = icon ?? (type === 'description' ? null : icons[type]);
  return type === 'error' ? (
    <AriaFieldError data-part="error" className={cn}>
      {(v) => {
        // No message (e.g. a single invalid radio in a group): no lone icon. Falls back to native validation messages.
        const message = typeof children === 'function' ? children(v) : (children ?? v.validationErrors.join(' '));
        return message ? (
          <>
            {lead}
            {message}
          </>
        ) : null;
      }}
    </AriaFieldError>
  ) : (
    <Text slot="description" className={cn}>
      {lead}
      {children as ReactNode}
    </Text>
  );
}

/** Figma "Description". */
export const Description = (props: Omit<HelperTextProps, 'type'>) => <HelperText {...props} type="description" />;
/** Figma "FieldError": renders only while the field is invalid. */
export const FieldError = (props: Omit<HelperTextProps, 'type'>) => <HelperText {...props} type="error" />;
