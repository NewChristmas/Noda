import type { HTMLAttributes, ReactNode } from 'react';
import { X } from 'lucevias';
import { Button as AriaButton } from 'react-aria-components';
import { useMessages } from '../LocaleProvider/useMessages';
import { cx } from '../../utils/cx';
import { ellipsis } from '../../utils/label';

export type ChipVariant = 'soft' | 'outline' | 'solid';
export type ChipColor =
  'default' | 'blue' | 'teal' | 'green' | 'lime' | 'yellow' | 'orange' | 'red' | 'magenta' | 'purple' | 'indigo';
export type ChipSize = 'sm' | 'md' | 'lg';

export const chipColors: Record<ChipColor, Record<ChipVariant, string>> = {
  default: {
    soft: 'bg-fill-secondary text-primary',
    outline: 'border border-primary text-primary',
    solid: 'bg-inverse text-inverse',
  },
  blue: {
    soft: 'bg-accent-blue-100 text-accent-blue-600',
    outline: 'border border-accent-blue-300 text-accent-blue-600',
    solid: 'bg-accent-blue-500 text-on-color',
  },
  teal: {
    soft: 'bg-accent-teal-100 text-accent-teal-600',
    outline: 'border border-accent-teal-300 text-accent-teal-600',
    solid: 'bg-accent-teal-500 text-on-color',
  },
  green: {
    soft: 'bg-accent-green-100 text-accent-green-600',
    outline: 'border border-accent-green-300 text-accent-green-600',
    solid: 'bg-accent-green-500 text-on-color',
  },
  lime: {
    soft: 'bg-accent-lime-100 text-accent-lime-600',
    outline: 'border border-accent-lime-300 text-accent-lime-600',
    solid: 'bg-accent-lime-500 text-on-color',
  },
  yellow: {
    soft: 'bg-accent-yellow-100 text-accent-yellow-600',
    outline: 'border border-accent-yellow-300 text-accent-yellow-600',
    solid: 'bg-accent-yellow-500 text-on-color',
  },
  orange: {
    soft: 'bg-accent-orange-100 text-accent-orange-500',
    outline: 'border border-accent-orange-300 text-accent-orange-500',
    solid: 'bg-accent-orange-500 text-on-color',
  },
  red: {
    soft: 'bg-accent-red-100 text-accent-red-500',
    outline: 'border border-accent-red-300 text-accent-red-500',
    solid: 'bg-accent-red-500 text-on-color',
  },
  magenta: {
    soft: 'bg-accent-magenta-100 text-accent-magenta-500',
    outline: 'border border-accent-magenta-300 text-accent-magenta-500',
    solid: 'bg-accent-magenta-500 text-on-color',
  },
  purple: {
    soft: 'bg-accent-purple-100 text-accent-purple-500',
    outline: 'border border-accent-purple-300 text-accent-purple-500',
    solid: 'bg-accent-purple-500 text-on-color',
  },
  indigo: {
    soft: 'bg-accent-indigo-100 text-accent-indigo-500',
    outline: 'border border-accent-indigo-300 text-accent-indigo-500',
    solid: 'bg-accent-indigo-500 text-on-color',
  },
};

export const chipSizes: Record<ChipSize, string> = {
  sm: 'h-24 px-8 gap-4 text-c2 [&>svg]:size-16',
  md: 'h-32 px-12 gap-4 text-c1 [&>svg]:size-16',
  lg: 'h-40 px-16 gap-8 text-c1 [&>svg]:size-20',
};

/** Shared by Chip and Tag. Disabled replaces the fill, stroke and label (Figma: bg, border, fg /disabled). */
export const chipClasses = (variant: ChipVariant, color: ChipColor, size: ChipSize) =>
  cx(
    'inline-flex w-fit max-w-full shrink-0 forced-edge items-center justify-center whitespace-nowrap rounded-(--shape-chip-container) outline-none',
    'transition-[background-color,border-color,box-shadow] duration-(--duration-fast) ease-standard motion-reduce:transition-none',
    chipColors[color][variant],
    variant === 'solid' ? '' : 'forced-colors:text-primary',
    chipSizes[size],
    '[&>svg]:shrink-0',
    variant === 'outline' ? 'data-disabled:border-disabled' : 'data-disabled:bg-state-disabled',
    'data-disabled:text-disabled',
  );

export const chipRemoveClasses =
  'hit-area flex shrink-0 cursor-default items-center justify-center rounded-full outline-none transition-[background-color,box-shadow,scale] duration-(--duration-fast) ease-standard press-scale data-hovered:bg-state-hover data-pressed:bg-state-pressed data-focus-visible:focus-ring';

export interface ChipProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'color'> {
  variant?: ChipVariant;
  color?: ChipColor;
  size?: ChipSize;
  /** Figma "Start icon". */
  startContent?: ReactNode;
  /** Figma "Remove": shows the remove button when provided. */
  onRemove?: () => void;
  /** Makes the chip itself a button (hover, pressed and focus states per Figma). */
  onPress?: () => void;
  isDisabled?: boolean;
  /** Accessible name of the remove button; defaults to "Remove <label>". */
  removeLabel?: string;
}

export function Chip({
  variant = 'soft',
  color = 'default',
  size = 'md',
  startContent,
  onRemove,
  onPress,
  isDisabled,
  removeLabel,
  className,
  children,
  ...props
}: ChipProps) {
  const t = useMessages();
  const [, , gap, , svg] = chipSizes[size].split(' ');
  const content = (
    <>
      {startContent}
      {ellipsis(children)}
    </>
  );
  return (
    <span
      {...props}
      data-disabled={isDisabled || undefined}
      className={cx(
        chipClasses(variant, color, size),
        startContent ? { sm: 'ps-4', md: 'ps-8', lg: 'ps-12' }[size] : '',
        // With a remove button the end padding shrinks, so the label sits in the optical centre of the chip.
        onRemove ? { sm: 'pe-4', md: 'pe-6', lg: 'pe-10' }[size] : '',
        onPress
          ? 'relative has-data-hovered:state-hover has-data-pressed:state-pressed has-data-focus-visible:focus-ring'
          : '',
        className,
      )}
    >
      {onPress ? (
        <AriaButton
          onPress={onPress}
          isDisabled={isDisabled}
          // The zone is measured from the chip, not from the label in it: `static` leaves the chip as its frame.
          className={`hit-area static flex min-w-0 cursor-default items-center whitespace-nowrap outline-none ${gap} ${svg} [&>svg]:shrink-0`}
        >
          {content}
        </AriaButton>
      ) : (
        content
      )}
      {onRemove && (
        <AriaButton
          onPress={onRemove}
          isDisabled={isDisabled}
          aria-label={
            removeLabel ?? (typeof children === 'string' ? t('common.remove', { name: children }) : t('chip.remove'))
          }
          className={`${chipRemoveClasses} size-16`}
        >
          <X aria-hidden weight="light" className="size-12" />
        </AriaButton>
      )}
    </span>
  );
}
