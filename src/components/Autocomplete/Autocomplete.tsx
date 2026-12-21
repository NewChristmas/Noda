import type { ReactNode } from 'react';
import { ComboBox, type ComboBoxProps } from '../ComboBox/ComboBox';

export interface AutocompleteProps<T extends object> extends Omit<ComboBoxProps<T>, 'showToggle' | 'showClear'> {
  /** Figma "Empty": message when nothing matches. */
  emptyContent?: ReactNode;
  /** Shows a spinner instead of the empty message while suggestions load. */
  isLoading?: boolean;
}

/**
 * Figma Autocomplete: a Combo Box field over a ListBox popover. Opens after the first character, accepts free text.
 * Figma "State = open" → `isOpen`, "Size" → `size`, nested ComboBox → `inputValue` and the field props, "Popover" → `children`.
 */
export function Autocomplete<T extends object>({
  emptyContent,
  isLoading,
  listBoxProps,
  ...props
}: AutocompleteProps<T>) {
  return (
    <ComboBox
      menuTrigger="input"
      allowsCustomValue
      {...props}
      showToggle={false}
      showClear={false}
      popoverClassName="rounded-(--shape-autocomplete-popover)!"
      listBoxProps={{ emptyLabel: emptyContent, isLoading, ...listBoxProps }}
    />
  );
}
