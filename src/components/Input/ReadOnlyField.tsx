import type { ReactNode, Ref } from 'react';

export interface ReadOnlyFieldProps {
  ref?: Ref<HTMLDivElement>;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  isInvalid?: boolean;
  /** The chrome of the field: `fieldBase`, `fieldVariants`, height and padding. */
  className?: string;
  children?: ReactNode;
}

/**
 * The read-only form of a field that is a button (Select, Cascader). A button that does nothing would confuse a screen
 * reader; a read-only text box says what this is. It is not an `<input>`, because the value can have chips and icons. The text can be selected and copied.
 */
export function ReadOnlyField({ isInvalid, ...props }: ReadOnlyFieldProps) {
  return <div {...props} role="textbox" aria-readonly tabIndex={0} data-invalid={isInvalid || undefined} />;
}
