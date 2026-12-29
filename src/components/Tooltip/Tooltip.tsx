import {
  cloneElement,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type HTMLAttributes,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { OverlayArrow, Tooltip as AriaTooltip, TooltipTriggerStateContext } from 'react-aria-components';
import { cx } from '../../utils/cx';
import { capture, glide, type Pose } from './glide';

export type TooltipColor =
  'default' | 'blue' | 'teal' | 'green' | 'lime' | 'yellow' | 'orange' | 'red' | 'magenta' | 'purple' | 'indigo';
export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipProps {
  /** The trigger: one focusable element (e.g. a Button) that accepts a ref and pointer/focus handlers. */
  children: ReactElement;
  content: ReactNode;
  shortcut?: ReactNode;
  color?: TooltipColor;
  placement?: TooltipPlacement;
  /** Gap between trigger and tooltip, px. */
  offset?: number;
  /** Arrow pointing at the trigger (Figma: Arrow). */
  showArrow?: boolean;
  className?: string;
}

const colors: Record<TooltipColor, string> = {
  default: 'text-inverse [--tip:var(--background-color-inverse)]',
  blue: 'text-on-color [--tip:var(--color-accent-blue-500)]',
  teal: 'text-on-color [--tip:var(--color-accent-teal-500)]',
  green: 'text-on-color [--tip:var(--color-accent-green-500)]',
  lime: 'text-on-color [--tip:var(--color-accent-lime-500)]',
  yellow: 'text-on-color [--tip:var(--color-accent-yellow-500)]',
  orange: 'text-on-color [--tip:var(--color-accent-orange-500)]',
  red: 'text-on-color [--tip:var(--color-accent-red-500)]',
  magenta: 'text-on-color [--tip:var(--color-accent-magenta-500)]',
  purple: 'text-on-color [--tip:var(--color-accent-purple-500)]',
  indigo: 'text-on-color [--tip:var(--color-accent-indigo-500)]',
};

type Look = Required<Pick<TooltipProps, 'content' | 'color' | 'placement' | 'offset' | 'showArrow'>> &
  Pick<TooltipProps, 'shortcut' | 'className'>;

/** What the shared popup shows: one trigger's tooltip. It stays after closing, until the popup has faded out. */
interface Shown {
  id: string;
  look: Look;
  isOpen: boolean;
}

interface TooltipApi {
  openId: string | null;
  /** Opens after the delay, or at once when a tooltip is (or just was) open. */
  show: (id: string, trigger: Element, look: Look) => void;
  /** Closes after the delay, so the pointer can reach the next trigger or the popup itself. */
  hide: () => void;
  close: () => void;
  /** New content for the tooltip that is open. */
  update: (id: string, look: Look) => void;
  /** The trigger is gone. */
  release: (id: string) => void;
}

const TooltipApiContext = createContext<TooltipApi | null>(null);

export interface TooltipProviderProps {
  children: ReactNode;
  /** Delay before the first tooltip opens, ms. */
  openDelay?: number;
  /** Delay before it closes, ms. The next tooltip within this time opens at once. */
  closeDelay?: number;
}

/** Put once near the app root. Tooltips inside it share one popup that moves from trigger to trigger. */
export function TooltipProvider({ children, openDelay = 500, closeDelay = 300 }: TooltipProviderProps) {
  const [shown, setShown] = useState<Shown | null>(null);
  const current = useRef<Shown | null>(null);
  const waiting = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const closedAt = useRef(0);
  const trigger = useRef<Element | null>(null);
  const popup = useRef<HTMLDivElement>(null);
  const from = useRef<Pose | null>(null);

  const set = useCallback((next: Shown | null) => {
    current.current = next;
    setShown(next);
  }, []);

  const cancel = useCallback(() => {
    clearTimeout(timer.current);
    waiting.current = null;
  }, []);

  const close = useCallback(() => {
    cancel();
    if (!current.current?.isOpen) return;
    closedAt.current = Date.now();
    set({ ...current.current, isOpen: false });
  }, [cancel, set]);

  const actions = useMemo(
    () => ({
      close,
      show(id: string, element: Element, look: Look) {
        cancel();
        const open = () => {
          waiting.current = null;
          if (current.current?.id !== id && popup.current) from.current = capture(popup.current);
          trigger.current = element;
          set({ id, look, isOpen: true });
        };
        if (current.current?.isOpen || Date.now() - closedAt.current < closeDelay) return open();
        waiting.current = id;
        timer.current = setTimeout(open, openDelay);
      },
      hide() {
        cancel();
        timer.current = setTimeout(close, closeDelay);
      },
      update(id: string, look: Look) {
        if (current.current?.isOpen && current.current.id === id) set({ id, look, isOpen: true });
      },
      release(id: string) {
        if (waiting.current === id) cancel();
        if (current.current?.id === id) close();
      },
    }),
    [cancel, close, closeDelay, openDelay, set],
  );

  useEffect(() => cancel, [cancel]);

  const isOpen = shown?.isOpen ?? false;
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, close]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the popup glides when another trigger takes it over.
  useLayoutEffect(() => {
    // A microtask runs after React Aria has placed the popup and its arrow, and still before the browser paints.
    queueMicrotask(() => {
      if (from.current && popup.current) glide(popup.current, from.current);
      from.current = null;
    });
  }, [shown?.id]);

  const openId = isOpen && shown ? shown.id : null;
  const api = useMemo(() => ({ ...actions, openId }), [actions, openId]);
  // The popup calls these when the pointer moves onto it and off it, and when the page scrolls.
  const state = useMemo(
    () => ({
      isOpen,
      shouldSkipAnimation: false,
      open() {
        cancel();
        if (current.current && !current.current.isOpen) set({ ...current.current, isOpen: true });
      },
      close: (immediate?: boolean) => (immediate ? close() : actions.hide()),
    }),
    [actions, cancel, close, isOpen, set],
  );

  return (
    <TooltipApiContext.Provider value={api}>
      {children}
      {shown && (
        <TooltipTriggerStateContext.Provider value={state}>
          <Popup id={shown.id} look={shown.look} isOpen={isOpen} popupRef={popup} triggerRef={trigger} />
        </TooltipTriggerStateContext.Provider>
      )}
    </TooltipApiContext.Provider>
  );
}

// Motion preset Tooltip (Figma `Motion/Tooltip`): medium · enter both ways; reduced motion only fades, fast · linear.
const motion =
  'transition-[opacity,scale] duration-(--duration-medium) ease-enter data-entering:scale-70 data-entering:opacity-0 data-exiting:scale-70 data-exiting:opacity-0 ' +
  'motion-reduce:scale-100! motion-reduce:duration-(--duration-fast) motion-reduce:ease-linear ' +
  'data-[placement=bottom]:origin-top data-[placement=top]:origin-bottom data-[placement=left]:origin-right data-[placement=right]:origin-left';

const arrowTurn = { top: '', bottom: 'rotate-180', left: '-rotate-90', right: 'rotate-90', center: '' };

/** Placed by the same React Aria positioning as Popover, but with the tooltip role and without a dialog's focus handling. */
function Popup({
  id,
  look,
  isOpen,
  popupRef,
  triggerRef,
}: {
  id: string;
  look: Look;
  isOpen: boolean;
  popupRef: Ref<HTMLDivElement>;
  triggerRef: { current: Element | null };
}) {
  return (
    <AriaTooltip
      // React Aria puts the id on the element, but its types leave it out.
      {...{ id }}
      ref={popupRef}
      isOpen={isOpen}
      triggerRef={triggerRef}
      placement={look.placement}
      offset={look.offset}
      containerPadding={8}
      arrowBoundaryOffset={8}
      className={cx('w-max max-w-240', colors[look.color], motion)}
    >
      <div
        data-tooltip-surface
        className={cx(
          'relative flex justify-center rounded-(--shape-tooltip-body) bg-(--tip) px-8 py-4 text-p3 shadow-2',
          look.className,
        )}
      >
        <div data-tooltip-content className="flex min-w-0 shrink-0 max-w-full items-center gap-8">
          {look.content}
          {look.shortcut && <span className="opacity-70">{look.shortcut}</span>}
        </div>
      </div>
      {look.showArrow && (
        <OverlayArrow>
          {({ placement }) => (
            <svg
              data-tooltip-arrow={placement}
              width={16}
              height={16}
              viewBox="0 0 16 16"
              aria-hidden
              className={cx('block fill-(--tip)', arrowTurn[placement ?? 'top'])}
            >
              <path d="M0 0 C3 0 4.2 .9 5.6 2.4 L6.5 3.3 C7.3 4.1 8.7 4.1 9.5 3.3 L10.4 2.4 C11.8 .9 13 0 16 0 Z" />
            </svg>
          )}
        </OverlayArrow>
      )}
    </AriaTooltip>
  );
}

type TriggerProps = HTMLAttributes<Element> & { ref?: Ref<Element> };

export function Tooltip({
  children,
  content,
  shortcut,
  color = 'default',
  placement = 'top',
  offset = 8,
  showArrow = true,
  className,
}: TooltipProps) {
  const api = useContext(TooltipApiContext);
  if (!api) throw new Error('Tooltip needs a TooltipProvider: wrap the app in it once, near the root.');
  const { openId, show, hide, close, update, release } = api;
  const id = useId();
  const element = useRef<Element | null>(null);
  const pressedAt = useRef(-Infinity);
  const look = useMemo(
    () => ({ content, shortcut, color, placement, offset, showArrow, className }),
    [content, shortcut, color, placement, offset, showArrow, className],
  );

  useEffect(() => update(id, look), [update, id, look]);
  useEffect(() => () => release(id), [release, id]);

  const props = (children as ReactElement<TriggerProps>).props;
  const childRef = props.ref;
  const ref = useCallback(
    (node: Element | null) => {
      element.current = node;
      if (typeof childRef === 'function') return childRef(node);
      if (childRef) childRef.current = node;
    },
    [childRef],
  );

  const open = () => {
    if (element.current && !element.current.matches(':disabled')) show(id, element.current, look);
  };

  return cloneElement(children as ReactElement<TriggerProps>, {
    ref,
    'aria-describedby': cx(props['aria-describedby'], openId === id && id) || undefined,
    // Touch has no hover: a tap runs the action without a tooltip.
    onPointerEnter: (e: PointerEvent) => {
      props.onPointerEnter?.(e);
      if (e.pointerType !== 'touch') open();
    },
    onPointerLeave: (e: PointerEvent) => {
      props.onPointerLeave?.(e);
      hide();
    },
    onPointerDown: (e: PointerEvent) => {
      props.onPointerDown?.(e);
      pressedAt.current = e.timeStamp;
      close();
    },
    onFocus: (e: FocusEvent) => {
      props.onFocus?.(e);
      // Focus that comes from a press must not bring back the tooltip the press has just closed.
      if (e.timeStamp - pressedAt.current > 1000 && e.target.matches(':focus-visible')) open();
    },
    onBlur: (e: FocusEvent) => {
      props.onBlur?.(e);
      hide();
    },
  });
}
