import { useContext, type ReactNode, type Ref } from 'react';
import {
  ColorField as AriaColorField,
  ColorFieldStateContext,
  type ColorFieldProps as AriaColorFieldProps,
} from 'react-aria-components';
import { FieldMessages, type FieldSuccessProps } from '../HelperText/FieldMessages';
import type { HelperTextProps } from '../HelperText/HelperText';
import { Input, type InputSize, type InputVariant } from '../Input/Input';
import { Label } from '../Label/Label';
import { ColorSwatch } from '../ColorSwatch/ColorSwatch';

export interface ColorFieldProps
  extends Omit<AriaColorFieldProps, 'children' | 'className' | 'style'>,
    FieldSuccessProps {
  /** Figma "Label". */
  label?: ReactNode;
  /** Tooltip content for the label's info icon. */
  labelInfo?: ReactNode;
  /** Figma "Helper Text". */
  description?: ReactNode;
  errorMessage?: HelperTextProps['children'];
  isOptional?: boolean;
  placeholder?: string;
  variant?: InputVariant;
  /** Figma "Size": sm 32, md 40, lg 48. */
  size?: InputSize;
  /** Figma "Swatch". Defaults to a live square swatch of the typed colour; pass `null` to hide it, or your own node (e.g. a button). */
  startContent?: ReactNode;
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

const swatchSizes = { sm: 'sm', md: 'sm', lg: 'md' } as const;
// Figma: the swatch is 16 / 20 / 24 px; the 20 px one has no Color Swatch size, so it is forced.
const swatchBox = { sm: '', md: 'size-20!', lg: '' } as const;

/** Square swatch of the field's current colour; an empty field shows a bg/tertiary swatch. */
export function ColorFieldSwatch({ size = 'md' }: { size?: InputSize }) {
  const color = useContext(ColorFieldStateContext)?.colorValue;
  return color ? (
    <ColorSwatch
      shape="square"
      size={swatchSizes[size]}
      color={color}
      className={`ms-(--edge-swatch) ${swatchBox[size]}`}
    />
  ) : (
    <span
      aria-hidden
      className={`relative ms-(--edge-swatch) block shrink-0 rounded-(--shape-color-swatch-container-sm) bg-fill-tertiary after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-strong/80 ${size === 'sm' ? 'size-16' : size === 'md' ? 'size-20' : 'size-24'}`}
    />
  );
}

export function ColorField({
  label,
  labelInfo,
  description,
  errorMessage,
  isSuccess,
  successMessage,
  isOptional,
  placeholder = '#RRGGBB',
  variant = 'outline',
  size = 'md',
  startContent,
  className,
  ...props
}: ColorFieldProps) {
  return (
    <AriaColorField
      {...props}
      data-success={isSuccess || undefined}
      className={`group flex max-w-full flex-col [:where(&)]:w-200 gap-8 ${className ?? ''}`}
    >
      {label && (
        <Label
          size={size === 'sm' ? 'sm' : 'md'}
          isRequired={props.isRequired}
          isOptional={isOptional}
          info={labelInfo}
        >
          {label}
        </Label>
      )}
      <Input
        variant={variant}
        size={size}
        placeholder={placeholder}
        startContent={startContent === undefined ? <ColorFieldSwatch size={size} /> : startContent}
        className={
          variant === 'underlined' ? undefined : 'rounded-[calc(var(--shape-color-field-field)*var(--field-scale,1))]!'
        }
      />
      <FieldMessages {...{ description, isSuccess, successMessage, errorMessage }} />
    </AriaColorField>
  );
}
