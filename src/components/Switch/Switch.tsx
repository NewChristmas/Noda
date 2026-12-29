import type { ReactNode } from 'react';
import { Check, X } from 'lucevias';
import { Switch as AriaSwitch, composeRenderProps, type SwitchProps as AriaSwitchProps } from 'react-aria-components';
import { cx } from '../../utils/cx';

export type SwitchSize = 'sm' | 'md' | 'lg';

export interface SwitchProps extends AriaSwitchProps {
  size?: SwitchSize;
  labelPlacement?: 'start' | 'end';
  description?: ReactNode;
  /** Figma "Thumb icon": check / cross mark inside the thumb. Off by default, as in Figma. */
  thumbIcon?: boolean;
}

// Thumb is inset 2px from the outer edge (left-2); on press it widens to Figma's 32/40/48 px (selected: grows leftwards, keeping the right inset).
const sizes: Record<
  SwitchSize,
  { track: string; thumb: string; shadow: string; icon: string; label: string; desc: string }
> = {
  sm: {
    track: 'h-20 w-44',
    thumb:
      'h-16 w-26 group-data-pressed/sw:w-32 group-data-selected/sw:translate-x-14 group-data-selected/sw:group-data-pressed/sw:translate-x-8',
    shadow: 'shadow-[0_1px_3px_var(--noda-shadow-key)]',
    icon: 'size-10',
    label: 'text-p2',
    desc: 'text-p3',
  },
  md: {
    track: 'h-24 w-54',
    thumb:
      'h-20 w-32 group-data-pressed/sw:w-40 group-data-selected/sw:translate-x-18 group-data-selected/sw:group-data-pressed/sw:translate-x-10',
    shadow: 'shadow-[0_1px_3px_var(--noda-shadow-key)]',
    icon: 'size-12',
    label: 'text-p1',
    desc: 'text-p2',
  },
  lg: {
    track: 'h-28 w-64',
    thumb:
      'h-24 w-38 group-data-pressed/sw:w-48 group-data-selected/sw:translate-x-22 group-data-selected/sw:group-data-pressed/sw:translate-x-12',
    shadow: 'shadow-[0_2px_6px_var(--noda-shadow-key)]',
    icon: 'size-14',
    label: 'text-p1',
    desc: 'text-p2',
  },
};

export function Switch({
  size = 'md',
  labelPlacement = 'end',
  description,
  thumbIcon = false,
  className,
  children,
  ...props
}: SwitchProps) {
  const s = sizes[size];
  return (
    <AriaSwitch
      {...props}
      className={composeRenderProps(className, (cn) =>
        cx(
          'group/sw hit-area inline-flex max-w-full cursor-default items-start gap-8 rounded-(--shape-switch-container) outline-none',
          labelPlacement === 'start' ? 'flex-row-reverse justify-end' : '',
          cn,
        ),
      )}
    >
      {composeRenderProps(
        children,
        (kids, { isSelected, isHovered, isPressed, isDisabled, isReadOnly, isFocusVisible }) => {
          // The two states swap colours, not just brightness: off is a grey track with a secondary knob (bg/strong, so it shows on bg/secondary too),
          // on is the filled accent track with a knob in the page colour. Hover and press stack bg/state/* layers.
          const fill = isDisabled
            ? isSelected
              ? 'bg-accent-muted'
              : 'bg-strong/50 forced-colors:bg-[Canvas]'
            : isReadOnly
              ? `bg-transparent ${isFocusVisible ? '' : 'shadow-[inset_0_0_0_1px_var(--border-color-secondary)]'}`
              : isSelected
                ? isHovered || isPressed
                  ? 'bg-state-accent-hover'
                  : 'bg-accent'
                : `bg-strong forced-colors:bg-[Canvas] ${isPressed ? 'state-pressed' : isHovered ? 'state-hover' : ''}`;
          const knob = isDisabled
            ? 'bg-primary forced-colors:bg-[GrayText]'
            : isReadOnly
              ? isSelected
                ? 'bg-icon-primary'
                : 'bg-(--color-icon-secondary)'
              : isSelected
                ? 'bg-primary'
                : 'bg-(--color-icon-secondary)';
          return (
            <>
              <span
                className={`relative shrink-0 forced-edge rounded-(--shape-switch-track) transition-[background-color,box-shadow] duration-(--duration-fast) ease-standard ${s.track} ${fill} ${isFocusVisible ? 'focus-ring' : ''}`}
              >
                <span
                  className={`absolute top-1/2 left-2 flex -translate-y-1/2 items-center justify-center rounded-(--shape-switch-thumb) ${knob} transition-[width,translate,background-color]  duration-(--duration-medium) ease-standard motion-reduce:transition-none ${s.thumb} ${isDisabled || isReadOnly || !isSelected ? '' : s.shadow}`}
                >
                  {thumbIcon &&
                    (isSelected ? (
                      <Check
                        aria-hidden
                        className={`${s.icon} ${isReadOnly && !isDisabled ? 'text-(--background-color-primary)' : 'text-icon-accent'}`}
                      />
                    ) : (
                      <X aria-hidden className={`${s.icon} text-(--background-color-primary)`} />
                    ))}
                </span>
              </span>
              {(kids || description) && (
                <span
                  className={`flex min-w-0 flex-col break-words ${isDisabled ? 'text-disabled' : ''} ${size === 'lg' ? 'pt-2' : ''}`}
                >
                  <span className={`${s.label} ${isDisabled ? '' : 'text-primary'}`}>{kids}</span>
                  {description && (
                    <span className={`${s.desc} ${isDisabled ? '' : 'text-secondary'}`}>{description}</span>
                  )}
                </span>
              )}
            </>
          );
        },
      )}
    </AriaSwitch>
  );
}
