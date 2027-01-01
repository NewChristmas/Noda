import {
  ToggleButton as AriaToggleButton,
  type ToggleButtonProps as AriaToggleButtonProps,
  composeRenderProps,
} from 'react-aria-components';
import { useAppLocale } from '../LocaleProvider/useMessages';
import { cx } from '../../utils/cx';

export type EmojiReactionButtonSize = 'sm' | 'md' | 'lg';

export interface EmojiReactionButtonProps extends Omit<AriaToggleButtonProps, 'children'> {
  size?: EmojiReactionButtonSize;
  /** Figma ".Emoji". */
  emoji: string;
  /** Figma ".Count": the number of reactions; hidden when undefined. */
  count?: number;
  /** Figma State "read-only": shows totals, no press. */
  isReadOnly?: boolean;
  'aria-label': string;
}

const sizes: Record<EmojiReactionButtonSize, string> = {
  sm: 'h-24 px-8 gap-4 text-[14px]',
  md: 'h-28 px-8 gap-8 text-[16px]',
  lg: 'h-32 px-12 gap-8 text-[18px]',
};

export function EmojiReactionButton({
  size = 'md',
  emoji,
  count,
  isReadOnly,
  isDisabled,
  className,
  ...props
}: EmojiReactionButtonProps) {
  const locale = useAppLocale() ?? 'en';
  return (
    <AriaToggleButton
      {...props}
      isDisabled={isDisabled}
      // Read-only stays focusable and keeps its label, but presses change nothing: the state is pinned and onChange dropped.
      // (aria-readonly is not allowed on a button, so it is not set.)
      isSelected={isReadOnly ? (props.isSelected ?? props.defaultSelected ?? false) : props.isSelected}
      onChange={isReadOnly ? undefined : props.onChange}
      data-readonly={isReadOnly || undefined}
      className={composeRenderProps(className, (cn) =>
        cx(
          'hit-area inline-flex shrink-0 cursor-default items-center justify-center whitespace-nowrap rounded-(--shape-emoji-reaction-button-container) border border-secondary bg-fill-secondary outline-none',
          'transition-[background-color,border-color,box-shadow,scale] duration-(--duration-fast) ease-standard not-data-readonly:press-scale',
          'not-data-readonly:not-data-selected:data-hovered:state-hover not-data-readonly:not-data-selected:data-pressed:state-pressed data-focus-visible:focus-ring data-disabled:opacity-50',
          'data-selected:border-accent data-selected:forced-mark data-selected:bg-accent-subtle data-selected:not-data-readonly:data-hovered:bg-accent-muted data-selected:not-data-readonly:data-pressed:bg-accent-muted',
          sizes[size],
          cn,
        ),
      )}
    >
      {({ isSelected }) => (
        <>
          <span aria-hidden className="leading-none">
            {emoji}
          </span>
          {count !== undefined && (
            <span className={`text-c2 font-semibold ${isSelected ? 'text-accent' : 'text-secondary'}`}>
              {new Intl.NumberFormat(locale).format(count)}
            </span>
          )}
        </>
      )}
    </AriaToggleButton>
  );
}
