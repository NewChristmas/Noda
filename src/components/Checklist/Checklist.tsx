import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion, type Transition } from 'motion/react';
import { useMessages } from '../LocaleProvider/useMessages';
import { Checkbox, type CheckboxSize } from '../Checkbox/Checkbox';

export interface ChecklistItemData {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  done: boolean;
  isDisabled?: boolean;
}

export interface ChecklistProps {
  items: ChecklistItemData[];
  /** Called when a box is ticked or cleared. Update `done` in `items`; the row then moves on its own. */
  onDoneChange?: (id: string, done: boolean) => void;
  /** Label of the divider above finished items. `null` draws a bare line. Default "Done". */
  doneLabel?: ReactNode | null;
  /** Strike through and mute finished items. Default true. */
  strikethrough?: boolean;
  /** How long a ticked row stays in place before it moves, in ms. Default 450. */
  holdDuration?: number;
  size?: CheckboxSize;
  /** Name of the list. */
  'aria-label'?: string;
  className?: string;
}

const move: Transition = { type: 'spring', duration: 0.55, bounce: 0.14 };
const fade: Transition = { duration: 0.25, ease: [0.2, 0, 0, 1] };
const STAGGER = 0.03;

/**
 * A to-do list. A ticked item is struck through, holds for a moment and then sinks below the "Done" divider;
 * the rows it leaves close the gap one after another. Clearing the box brings it back up.
 */
export function Checklist({
  items,
  onDoneChange,
  doneLabel: doneLabelProp,
  strikethrough = true,
  holdDuration = 450,
  size = 'md',
  'aria-label': label,
  className = '',
}: ChecklistProps) {
  const t = useMessages();
  const doneLabel = doneLabelProp === undefined ? t('common.done') : doneLabelProp;
  const reduce = useReducedMotion();
  // Which group each row is drawn in. It follows `done` after the hold, so the strike registers first.
  const [placed, setPlaced] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(items.map((i) => [i.id, i.done])),
  );
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const prevOrder = useRef<string[]>([]);

  useEffect(() => {
    const hold = reduce ? 150 : holdDuration;
    for (const item of items) {
      const at = placed[item.id];
      if (at === undefined) {
        setPlaced((p) => ({ ...p, [item.id]: item.done }));
        continue;
      }
      const pending = timers.current.get(item.id);
      if (at === item.done) {
        if (pending) {
          clearTimeout(pending);
          timers.current.delete(item.id);
        }
        continue;
      }
      if (pending) continue;
      timers.current.set(
        item.id,
        setTimeout(() => {
          timers.current.delete(item.id);
          setPlaced((p) => ({ ...p, [item.id]: item.done }));
        }, hold),
      );
    }
  }, [items, placed, holdDuration, reduce]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const open = items.filter((i) => !(placed[i.id] ?? i.done));
  const done = items.filter((i) => placed[i.id] ?? i.done);
  const order = [...open, ...done].map((i) => i.id);
  // Rows that change place close the gap in sequence, capped so a long list does not drag.
  const delayOf = (id: string, index: number) =>
    reduce || prevOrder.current[index] === id ? 0 : Math.min(index, 8) * STAGGER;
  useEffect(() => {
    prevOrder.current = order;
  });

  const row = (item: ChecklistItemData, index: number) => {
    const struck = strikethrough && item.done;
    return (
      <motion.li
        key={item.id}
        layout={reduce ? false : 'position'}
        transition={{ layout: { ...move, delay: delayOf(item.id, index) } }}
        className="flex min-h-40 items-center [--hit-y:0px]"
      >
        <Checkbox
          size={size}
          isSelected={item.done}
          isDisabled={item.isDisabled}
          onChange={(v) => onDoneChange?.(item.id, v)}
          description={item.description}
          className="py-8"
        >
          {/* The line is a background, so it runs through every line of a long title. */}
          <span
            className={`transition-[color,background-size] duration-(--duration-medium) ease-standard motion-reduce:transition-none ${strikethrough ? 'bg-[linear-gradient(currentColor,currentColor)] bg-position-[0_50%] bg-no-repeat' : ''} ${struck ? 'bg-size-[100%_1px] text-secondary' : 'bg-size-[0%_1px]'}`}
          >
            {item.title}
          </span>
        </Checkbox>
      </motion.li>
    );
  };

  return (
    <LayoutGroup>
      <ul aria-label={label} className={`flex flex-col ${className}`}>
        {open.map((item, i) => row(item, i))}
        <AnimatePresence initial={false}>
          {done.length > 0 && (
            <motion.li
              key="__done"
              layout={reduce ? false : 'position'}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ ...fade, layout: move }}
              className="flex items-center gap-8 pt-12 pb-4"
            >
              {doneLabel != null && (
                <span role="heading" aria-level={3} className="text-c1 font-medium text-secondary">
                  {doneLabel}
                </span>
              )}
              <span aria-hidden className="h-1 flex-1 bg-(--border-color-primary)" />
            </motion.li>
          )}
        </AnimatePresence>
        {done.map((item, i) => row(item, open.length + i))}
      </ul>
    </LayoutGroup>
  );
}
