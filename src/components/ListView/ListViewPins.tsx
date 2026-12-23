import {
  Children,
  isValidElement,
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import {
  Collection,
  GridListHeader,
  GridListSection,
  type ButtonProps,
  type GridListProps,
  type Key,
} from 'react-aria-components';
import { PushPin, PushPinSlash } from 'lucevias';
import { IconButton } from '../IconButton/IconButton';
import { useMessages } from '../LocaleProvider/useMessages';
import { cx } from '../../utils/cx';

export interface PinOptions {
  /**
   * Rows kept in a "Pinned" section at the top (controlled). Any of the pin props turns pinning on: a row gets a pin
   * button, and on a touch screen press and hold does the same. Every row needs an `id`.
   */
  pinnedKeys?: Iterable<Key>;
  /** Rows pinned at the start (uncontrolled). */
  defaultPinnedKeys?: Iterable<Key>;
  /** Runs with all pinned rows after one is pinned or unpinned. */
  onPinnedChange?: (keys: Set<Key>) => void;
  /** Title of the pinned section; defaults to "Pinned". */
  pinnedLabel?: string;
}

export function usePins({ pinnedKeys, defaultPinnedKeys, onPinnedChange }: PinOptions) {
  const [inner, setInner] = useState<ReadonlySet<Key>>(() => new Set(defaultPinnedKeys));
  const isControlled = pinnedKeys !== undefined;
  const pinned = isControlled ? new Set(pinnedKeys) : inner;
  // The caller may pass a new array on every render; the rows only care about what is in it.
  const latest = useRef(pinned);
  const isSame = latest.current.size === pinned.size && [...pinned].every((key) => latest.current.has(key));
  if (!isSame) latest.current = pinned;
  const stable = latest.current;

  const toggle = useCallback(
    (key: Key) => {
      const next = new Set(stable);
      if (!next.delete(key)) next.add(key);
      if (!isControlled) setInner(next);
      onPinnedChange?.(next);
    },
    [stable, isControlled, onPinnedChange],
  );
  return { isOn: !!(isControlled || defaultPinnedKeys || onPinnedChange), pinned: stable, toggle };
}

const HOLD_MS = 500;
const HOLD_SLOP = 8;

/** Press and hold with a finger or a pen. A mouse has the pin button on hover. */
export function usePressAndHold(onHold?: () => void) {
  const [isHolding, setHolding] = useState(false);
  const cancel = useRef<() => void>(undefined);
  useEffect(() => () => cancel.current?.(), []);
  if (!onHold) return { isHolding: false, handlers: undefined };

  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' || (e.target as Element).closest('button, a, input, label')) return;
    cancel.current?.();
    const { clientX: x, clientY: y } = e;
    const listeners = new AbortController();
    const stop = () => {
      clearTimeout(timer);
      listeners.abort();
      setHolding(false);
    };
    const timer = setTimeout(() => {
      stop();
      onHold();
    }, HOLD_MS);
    cancel.current = stop;
    setHolding(true);
    // On the window: React Aria releases the pointer, so a fast swipe leaves the row before its first move and the
    // row never hears of it.
    const options = { signal: listeners.signal, capture: true };
    window.addEventListener(
      'pointermove',
      (move) => {
        if (Math.hypot(move.clientX - x, move.clientY - y) > HOLD_SLOP) stop();
      },
      options,
    );
    window.addEventListener('pointerup', stop, options);
    window.addEventListener('pointercancel', stop, options);
  };
  return { isHolding, handlers: { onPointerDown } };
}

type PinnedSectionsProps<T> = Pick<GridListProps<T>, 'items' | 'children' | 'dependencies'> & {
  pinned: ReadonlySet<Key>;
  label?: string;
};

/** Splits the rows into the pinned ones and the rest. Both keep the order of the list. */
export function PinnedSections<T extends object>({
  items,
  children,
  dependencies,
  pinned,
  label,
}: PinnedSectionsProps<T>) {
  const t = useMessages();
  const isDynamic = typeof children === 'function';
  const rows: unknown[] = isDynamic ? [...(items ?? [])] : Children.toArray(children);
  // Rows come as data with an `id`, or as elements with an `id` prop.
  const isPinned = (row: unknown) => {
    const data = (isValidElement(row) ? row.props : row) as { id?: Key; key?: Key };
    return pinned.has((data.id ?? data.key) as Key);
  };
  const top = rows.filter(isPinned);
  const rest = rows.filter((row) => !isPinned(row));
  const render = (group: unknown[]) =>
    isDynamic ? (
      <Collection items={group as T[]} dependencies={dependencies}>
        {children as (item: T) => ReactElement}
      </Collection>
    ) : (
      (group as ReactNode[])
    );
  return (
    <>
      {top.length > 0 && (
        <GridListSection id="noda-pinned">
          <GridListHeader className="flex items-center gap-4 px-12 pt-8 pb-4 text-p3 text-secondary enter-rise [&_svg]:size-16">
            <PushPin aria-hidden />
            {label ?? t('listView.pinned')}
          </GridListHeader>
          {render(top)}
        </GridListSection>
      )}
      {rest.length > 0 && (
        <GridListSection
          id="noda-others"
          aria-label={t('listView.others')}
          className={
            top.length > 0
              ? 'relative mt-4 pt-4 before:absolute before:inset-x-12 before:top-0 before:h-px before:bg-(--border-color-secondary)'
              : undefined
          }
        >
          {render(rest)}
        </GridListSection>
      )}
    </>
  );
}

/** Always there for the keyboard and touch; with a mouse an unpinned row shows it on hover. */
export function PinButton({
  isPinned,
  rowName = '',
  ...props
}: Pick<ButtonProps, 'isDisabled' | 'onPress'> & { isPinned: boolean; rowName?: string }) {
  const t = useMessages();
  return (
    <IconButton
      {...props}
      data-pin
      variant="ghost"
      size="sm"
      aria-label={t(isPinned ? 'listView.unpin' : 'listView.pin', { row: rowName }).trim()}
      icon={
        isPinned ? (
          <>
            <PushPin aria-hidden className="group-hover/pin:hidden" />
            <PushPinSlash aria-hidden className="hidden group-hover/pin:block" />
          </>
        ) : (
          <PushPin aria-hidden />
        )
      }
      className={cx(
        'group/pin',
        !isPinned &&
          'transition-[background-color,opacity,scale] group-hover:opacity-100 group-data-focus-visible:opacity-100 data-focus-visible:opacity-100 [@media(hover:hover)]:opacity-0',
      )}
    />
  );
}
