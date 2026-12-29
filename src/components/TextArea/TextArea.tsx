import { useState, type ReactNode } from 'react';
import {
  Group,
  TextArea as AriaTextArea,
  TextField as AriaTextField,
  type TextFieldProps as AriaTextFieldProps,
} from 'react-aria-components';
import { FieldMessages, type FieldSuccessProps } from '../HelperText/FieldMessages';
import type { HelperTextProps } from '../HelperText/HelperText';
import { fieldBase, fieldText, fieldVariants, type InputSize, type InputVariant } from '../Input/Input';
import { Label } from '../Label/Label';
import { cx } from '../../utils/cx';

export interface TextAreaProps extends Omit<AriaTextFieldProps, 'children' | 'className'>, FieldSuccessProps {
  /** Figma "Label". */
  label?: ReactNode;
  /** Tooltip content for the label's info icon (Figma "Info"). */
  labelInfo?: ReactNode;
  /** Figma "Label placement". */
  labelPlacement?: 'outside' | 'inside';
  /** Figma "Helper Text". */
  description?: ReactNode;
  errorMessage?: HelperTextProps['children'];
  placeholder?: string;
  isOptional?: boolean;
  variant?: InputVariant;
  size?: InputSize;
  /** Figma "Resize handle": vertical resizing from the bottom-right corner. */
  resize?: boolean;
  /** Figma "Size · min rows": min height from the line height × rows instead of the size's fixed height. */
  minRows?: number;
  /** Grow with the text from the size's min height up to `maxHeight`, then scroll. */
  autoGrow?: boolean;
  /** Max height in px when `autoGrow` is on. */
  maxHeight?: number;
  className?: string;
}

// Figma field: height, padding, value text style. The textarea scrolls edge to edge, so the vertical padding lives on it.
const sizes: Record<
  InputSize,
  { box: string; py: string; pt: string; pb: number; pl: string; pr: string; text: string }
> = {
  sm: { box: 'h-80 min-h-80', py: 'py-8', pt: 'pt-8', pb: 8, pl: 'pl-12', pr: 'pr-1', text: 'text-p2' },
  md: { box: 'h-120 min-h-120', py: 'py-8', pt: 'pt-8', pb: 8, pl: 'pl-12', pr: 'pr-1', text: 'text-p2' },
  lg: { box: 'h-144 min-h-144', py: 'py-12', pt: 'pt-12', pb: 12, pl: 'pl-16', pr: 'pr-5', text: 'text-p1' },
};

const resizeIcon = (
  <svg
    width="6"
    height="6"
    viewBox="0 0 6 6"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    aria-hidden
    className="block"
  >
    <path d="M6 0 0 6M6 3 3 6" />
  </svg>
);

// Firefox and older Safari lack `field-sizing: content`: there autoGrow measures the text instead.
const supportsFieldSizing = typeof CSS !== 'undefined' && CSS.supports('field-sizing', 'content');
const growToContent = (el: HTMLTextAreaElement | null) => {
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = `${el.scrollHeight}px`;
};

export function TextArea({
  label,
  labelInfo,
  labelPlacement = 'outside',
  description,
  errorMessage,
  isSuccess,
  successMessage,
  placeholder,
  isOptional,
  variant = 'outline',
  size = 'md',
  resize = true,
  minRows,
  autoGrow = false,
  maxHeight = 320,
  className,
  ...props
}: TextAreaProps) {
  const s = sizes[size];
  const inside = Boolean(label) && labelPlacement === 'inside';
  const underlined = variant === 'underlined';
  const [length, setLength] = useState((props.value ?? props.defaultValue ?? '').length);
  const showCount = Boolean(props.maxLength) && !props.isReadOnly;
  const count = props.value !== undefined ? props.value.length : length;

  return (
    <AriaTextField
      {...props}
      data-success={isSuccess || undefined}
      onChange={(v) => {
        setLength(v.length);
        props.onChange?.(v);
      }}
      className={`group flex flex-col gap-8 ${className ?? ''}`}
    >
      {label && !inside && (
        <Label
          size={size === 'sm' ? 'sm' : 'md'}
          isRequired={props.isRequired}
          isOptional={isOptional}
          info={labelInfo}
        >
          {label}
        </Label>
      )}
      <Group
        className={cx(
          fieldBase.replace('gap-8', 'gap-2'),
          'relative flex-col overflow-hidden',
          // The box itself resizes, so the handle stays in its bottom-right corner; the native grip is hidden under our icon.
          resize ? 'resize-y [&::-webkit-resizer]:bg-transparent' : '',
          minRows ? '' : autoGrow ? s.box.split(' ')[1] : s.box,
          underlined ? 'pr-2' : `rounded-[calc(var(--shape-text-area-field)*var(--field-scale,1))] ${s.pl} ${s.pr}`,
          inside ? s.pt : '',
          size === 'sm' && '[--field-scale:0.75]',
          fieldVariants[variant],
        )}
        style={autoGrow ? { maxHeight } : undefined}
      >
        {inside && (
          <Label size="inside" isRequired={props.isRequired} isOptional={isOptional} info={labelInfo}>
            {label}
          </Label>
        )}
        <AriaTextArea
          placeholder={placeholder}
          ref={autoGrow && !supportsFieldSizing ? growToContent : undefined}
          onInput={autoGrow && !supportsFieldSizing ? (e) => growToContent(e.currentTarget) : undefined}
          style={minRows ? { minHeight: `calc(${minRows}lh + ${inside ? s.pb : s.pb * 2}px)` } : undefined}
          className={cx(
            fieldText,
            `min-h-0 resize-none [scrollbar-gutter:stable] ${autoGrow ? '[field-sizing:content]' : 'flex-1'}`,
            // Figma scrollbar: 4px from the right edge, 12px from top and bottom.
            inside ? `pt-0 ${s.py.replace('py', 'pb')}` : `${s.py} [&::-webkit-scrollbar-track]:my-11`,
            underlined ? 'pr-0' : 'pr-1',
            inside ? 'text-p1' : s.text,
          )}
        />
        {/* Figma: 8px from the outer edge; absolute offsets start inside the 1px border. */}
        {resize && (
          <span
            className={`pointer-events-none absolute bottom-7 text-icon-secondary group-data-disabled:text-icon-disabled ${underlined ? 'right-1' : 'right-7'}`}
          >
            {resizeIcon}
          </span>
        )}
      </Group>
      {(description || errorMessage || (isSuccess && successMessage) || showCount) && (
        <div className="flex gap-8">
          <div className="flex min-w-0 flex-1 flex-col">
            <FieldMessages {...{ description, isSuccess, successMessage, errorMessage }} />
          </div>
          {showCount && (
            <span className="text-p3 text-secondary tabular-nums group-data-disabled:text-disabled">
              {count}/{props.maxLength}
            </span>
          )}
        </div>
      )}
    </AriaTextField>
  );
}
