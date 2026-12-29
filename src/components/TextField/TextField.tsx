import type { ReactNode } from 'react';
import { TextField as AriaTextField, type TextFieldProps as AriaTextFieldProps } from 'react-aria-components';
import { FieldMessages, type FieldSuccessProps } from '../HelperText/FieldMessages';
import type { HelperTextProps } from '../HelperText/HelperText';
import { Input, type InputSize, type InputVariant } from '../Input/Input';
import { Label } from '../Label/Label';

export interface TextFieldProps extends Omit<AriaTextFieldProps, 'children' | 'className'>, FieldSuccessProps {
  label?: ReactNode;
  /** Tooltip content for the label's info icon (Figma "Info"). */
  labelInfo?: ReactNode;
  description?: ReactNode;
  errorMessage?: HelperTextProps['children'];
  placeholder?: string;
  isOptional?: boolean;
  variant?: InputVariant;
  size?: InputSize;
  labelPlacement?: 'outside' | 'inside';
  startContent?: ReactNode;
  endContent?: ReactNode;
  className?: string;
}

export function TextField({
  label,
  labelInfo,
  description,
  errorMessage,
  isSuccess,
  successMessage,
  placeholder,
  isOptional,
  variant = 'outline',
  size = 'md',
  labelPlacement = 'outside',
  startContent,
  endContent,
  className,
  ...props
}: TextFieldProps) {
  const inside = labelPlacement === 'inside' && !!label;
  const labelEl = label && (
    <Label
      size={inside ? 'inside' : size === 'sm' ? 'sm' : 'md'}
      isRequired={props.isRequired}
      isOptional={isOptional}
      info={labelInfo}
    >
      {label}
    </Label>
  );
  return (
    <AriaTextField
      {...props}
      data-success={isSuccess || undefined}
      className={`group flex flex-col gap-8 ${className ?? ''}`}
    >
      {!inside && labelEl}
      <Input
        variant={variant}
        size={size}
        placeholder={placeholder}
        startContent={startContent}
        endContent={endContent}
        insideLabel={inside ? labelEl : undefined}
      />
      <FieldMessages {...{ description, isSuccess, successMessage, errorMessage }} />
    </AriaTextField>
  );
}
