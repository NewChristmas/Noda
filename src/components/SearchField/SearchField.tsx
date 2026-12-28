import type { ReactNode } from 'react';
import {
  Group,
  Input,
  SearchField as AriaSearchField,
  type SearchFieldProps as AriaSearchFieldProps,
} from 'react-aria-components';
import { MagnifyingGlass } from 'lucevias';
import { CloseButton } from '../CloseButton/CloseButton';
import { fieldBase, fieldText, fieldVariants, type InputSize } from '../Input/Input';
import { useMessages } from '../LocaleProvider/useMessages';
import { cx } from '../../utils/cx';

export type SearchFieldVariant = 'filled' | 'outline' | 'glass';

export interface SearchFieldProps extends Omit<AriaSearchFieldProps, 'children' | 'className'> {
  variant?: SearchFieldVariant;
  size?: InputSize;
  placeholder?: string;
  /** Figma "Shortcut": a hint such as a Kbd, shown while the field is empty. Pair it with `aria-keyshortcuts`. */
  shortcut?: ReactNode;
  /** Set to `Meta+K` style keys when `shortcut` is shown. */
  'aria-keyshortcuts'?: string;
  className?: string;
}

const sizes: Record<InputSize, { box: string; text: string; icon: string; close: 'sm' | 'md' }> = {
  sm: { box: 'h-32 px-12', text: 'text-p2', icon: '[&_svg]:size-16', close: 'sm' },
  md: { box: 'h-40 px-12', text: 'text-p2', icon: '[&_svg]:size-20', close: 'sm' },
  lg: { box: 'h-48 px-16', text: 'text-p1', icon: '[&_svg]:size-20', close: 'md' },
};

const glass =
  'glass border border-transparent not-focus-within:data-hovered:state-hover focus-within:border-(--border-color-focus) focus-within:forced-focus-inset data-disabled:opacity-50';

export function SearchField({
  variant = 'filled',
  size = 'md',
  placeholder,
  shortcut,
  className,
  'aria-keyshortcuts': keys,
  ...props
}: SearchFieldProps) {
  const t = useMessages();
  const s = sizes[size];
  const label = props['aria-label'] ?? (props['aria-labelledby'] ? undefined : t('common.search'));
  return (
    <div role="search" aria-label={label} className={className}>
      <AriaSearchField {...props} aria-label={label} className="group">
        {({ isDisabled, isInvalid }) => (
          <Group
            isDisabled={isDisabled}
            isInvalid={isInvalid}
            className={cx(
              fieldBase,
              'items-center rounded-(--shape-search-field-container)',
              s.box,
              s.icon,
              s.text,
              variant === 'glass' ? glass : fieldVariants[variant],
            )}
          >
            <MagnifyingGlass aria-hidden />
            <Input
              placeholder={placeholder}
              aria-keyshortcuts={keys}
              className={`${fieldText} caret-(--text-color-accent) [&::-webkit-search-cancel-button]:hidden`}
            />
            {shortcut && !props.isReadOnly && (
              <span className="hidden shrink-0 group-data-empty:inline-flex">{shortcut}</span>
            )}
            {!props.isReadOnly && (
              <CloseButton
                size={s.close}
                aria-label={t('searchField.clear')}
                className="enter-pop group-data-empty:hidden"
              />
            )}
          </Group>
        )}
      </AriaSearchField>
    </div>
  );
}
