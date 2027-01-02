import { Button as AriaButton } from 'react-aria-components';
import { cx } from '../../utils/cx';
import type { PlacedItem } from './layout';
import { statuses } from './statuses';

interface LanesBarProps {
  placed: PlacedItem;
  /** Everything about the item, for screen readers. */
  label: string;
  isTabStop: boolean;
  /** It goes on outside the axis: the side is flat. */
  isCutAtStart: boolean;
  isCutAtEnd: boolean;
  onHoverChange: (isHovered: boolean) => void;
  onFocusChange: (isFocused: boolean) => void;
  onPress: () => void;
}

/** One piece of work. The narrower it is the less it shows: text and icon, only the icon, only the color. */
export function LanesBar({ placed, label, isTabStop, isCutAtStart, isCutAtEnd, ...props }: LanesBarProps) {
  const { item, status } = placed;
  const { icon, bar, tint } = statuses[status];
  return (
    <AriaButton
      {...props}
      data-lanes-item={item.id}
      data-status={status}
      aria-label={label}
      excludeFromTabOrder={!isTabStop}
      className={cx(
        'absolute inset-y-0 inset-s-0 inset-e-1 flex forced-edge cursor-default items-center justify-center gap-6 overflow-hidden rounded-(--shape-agenda-event-container) text-start outline-none transition-[background-color,box-shadow] duration-(--duration-fast) ease-standard data-focus-visible:z-1 data-focus-visible:focus-ring data-hovered:state-hover data-pressed:state-pressed @min-[40px]:px-8 @min-[72px]:justify-start motion-reduce:transition-none',
        isCutAtStart && 'rounded-s-none',
        isCutAtEnd && 'rounded-e-none',
        bar,
      )}
    >
      {status !== 'complete' && status !== 'planned' && (
        <span aria-hidden className={cx('hidden shrink-0 @min-[22px]:flex [&_svg]:size-16', tint)}>
          {icon}
        </span>
      )}
      <span className="hidden min-w-0 truncate @min-[72px]:block">{item.label}</span>
    </AriaButton>
  );
}
