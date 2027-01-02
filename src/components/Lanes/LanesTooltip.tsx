import { useRef } from 'react';
import { Tooltip as AriaTooltip, TooltipTriggerStateContext } from 'react-aria-components';
import { cx } from '../../utils/cx';
import { useMessages } from '../LocaleProvider/useMessages';
import type { PlacedItem } from './layout';
import { statuses } from './statuses';

interface LanesTooltipProps {
  /** Finds the item on the page. */
  target: () => HTMLElement | null;
  placed?: PlacedItem;
  time?: string;
  duration?: string;
  /** “From Researcher”, “To Writer”. */
  passed?: string[];
  /** The page was scrolled. */
  onClose: () => void;
}

/** One tooltip for all items. Screen readers get the same text as the name of the item. */
export function LanesTooltip({ target, placed, time, duration, passed = [], onClose }: LanesTooltipProps) {
  const t = useMessages();
  const ref = useRef<HTMLElement | null>(null);
  ref.current = target();
  const isOpen = placed !== undefined;

  return (
    // React Aria reads the state of a tooltip without a trigger from here.
    <TooltipTriggerStateContext.Provider value={{ isOpen, shouldSkipAnimation: false, open() {}, close: onClose }}>
      <AriaTooltip
        triggerRef={ref}
        placement="top"
        offset={8}
        containerPadding={8}
        className="pointer-events-none w-max max-w-280 rounded-(--shape-chart-tooltip-container) bg-overlay px-12 py-8 text-p3 shadow-3 dark:bg-tertiary"
      >
        {placed && (
          <div className="flex flex-col gap-4 text-secondary">
            <div className="font-medium wrap-break-word text-primary">{placed.item.label}</div>
            <div className="flex items-center gap-6">
              <span aria-hidden className={cx('flex shrink-0 [&_svg]:size-16', statuses[placed.status].tint)}>
                {statuses[placed.status].icon}
              </span>
              {t(statuses[placed.status].label)}
            </div>
            <div className="flex flex-wrap justify-between gap-x-16 tabular-nums">
              <span>{time}</span>
              <span>{duration}</span>
            </div>
            {placed.item.detail && <div className="wrap-break-word">{placed.item.detail}</div>}
            {passed.map((text) => (
              <div key={text} className="wrap-break-word">
                {text}
              </div>
            ))}
          </div>
        )}
      </AriaTooltip>
    </TooltipTriggerStateContext.Provider>
  );
}
