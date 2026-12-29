import { createContext, useContext, type ReactNode } from 'react';
import {
  Button as AriaButton,
  Tag as AriaTag,
  TagGroup as AriaTagGroup,
  TagList,
  type TagGroupProps as AriaTagGroupProps,
  type TagListProps,
  type TagProps as AriaTagProps,
} from 'react-aria-components';
import { X } from 'lucevias';
import { chipClasses, chipRemoveClasses, type ChipColor, type ChipSize, type ChipVariant } from '../Chip/Chip';
import { HelperText } from '../HelperText/HelperText';
import { Label } from '../Label/Label';
import { cx } from '../../utils/cx';
import { ellipsis } from '../../utils/label';

export type TagGroupSize = Exclude<ChipSize, 'lg'>;

const SizeCtx = createContext<TagGroupSize>('md');

export interface TagGroupProps<T extends object>
  extends Omit<AriaTagGroupProps, 'children' | 'className'>,
    Pick<TagListProps<T>, 'items' | 'renderEmptyState'> {
  size?: TagGroupSize;
  /** Figma "Label". */
  label?: ReactNode;
  /** Figma "Helper Text". */
  description?: ReactNode;
  /** Tag elements, or a render function when `items` is set. */
  children?: ReactNode | ((item: T) => ReactNode);
  className?: string;
}

export function TagGroup<T extends object>({
  size = 'md',
  label,
  description,
  items,
  renderEmptyState,
  children,
  className,
  ...props
}: TagGroupProps<T>) {
  return (
    <AriaTagGroup {...props} className={`group flex w-full flex-col gap-8 ${className ?? ''}`}>
      {label && <Label size={size}>{label}</Label>}
      <SizeCtx.Provider value={size}>
        <TagList items={items} renderEmptyState={renderEmptyState} className="flex flex-wrap gap-8">
          {children as TagListProps<T>['children']}
        </TagList>
      </SizeCtx.Provider>
      {description && <HelperText size="sm">{description}</HelperText>}
    </AriaTagGroup>
  );
}

export interface TagProps extends Omit<AriaTagProps, 'className' | 'children'> {
  variant?: ChipVariant;
  color?: ChipColor;
  /** Figma "Start icon". */
  startContent?: ReactNode;
  children?: ReactNode;
  className?: string;
}

/** A Chip inside a TagGroup. The remove button appears when the group has `onRemove`; selected tags turn solid. */
export function Tag({ variant = 'soft', color = 'default', startContent, children, className, ...props }: TagProps) {
  const size = useContext(SizeCtx);
  return (
    <AriaTag
      textValue={typeof children === 'string' ? children : undefined}
      {...props}
      className={({ isSelected, allowsRemoving }) =>
        cx(
          chipClasses(isSelected ? 'solid' : variant, color, size),
          'hit-area cursor-default data-hovered:state-hover data-pressed:state-pressed data-focus-visible:focus-ring',
          // A new tag pops in; a pressed one squeezes. The chip's own transition list already covers colours.
          'enter-pop transition-[background-color,border-color,box-shadow,scale] duration-(--duration-fast) ease-standard press-scale',
          // Remove button is 16: equal gap above and to its right (sm 4, md 8).
          allowsRemoving ? (size === 'sm' ? 'pr-4!' : 'pr-8!') : '',
          className,
        )
      }
    >
      {({ allowsRemoving }) => (
        <>
          {startContent}
          {ellipsis(children)}
          {allowsRemoving && (
            <AriaButton slot="remove" className={`${chipRemoveClasses} size-16`}>
              <X aria-hidden weight="light" className="size-12" />
            </AriaButton>
          )}
        </>
      )}
    </AriaTag>
  );
}
