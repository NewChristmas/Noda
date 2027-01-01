import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from 'react';
import { CheckCircle, Info, Warning, WarningCircle } from 'lucevias';
import {
  Button as AriaButton,
  Text,
  UNSTABLE_Toast as AriaToast,
  UNSTABLE_ToastContent as AriaToastContent,
  UNSTABLE_ToastQueue as ToastQueue,
  UNSTABLE_ToastRegion as AriaToastRegion,
  type ToastOptions,
} from 'react-aria-components';
import { useMessages } from '../LocaleProvider/useMessages';
import { CloseButton } from '../CloseButton/CloseButton';
import { Spinner } from '../Spinner/Spinner';
import { useBottomInset } from '../../utils/bottomBar';
import { cx } from '../../utils/cx';
import { LeavingQueue } from './leavingToasts';

export type ToastType = 'default' | 'success' | 'warning' | 'danger' | 'loading';
export type ToastVariant = 'surface' | 'inverse';

/** What a toast shows. Figma property → code: Status → type, Variant → variant, Title/Description → title/description, Action → action, Close → closeButton, Icon → icon. */
export interface ToastContent {
  type?: ToastType;
  variant?: ToastVariant;
  title: ReactNode;
  description?: ReactNode;
  /** One short verb, e.g. Undo or Retry. Pressing it runs `onPress` and closes the toast. */
  action?: { label: string; onPress?: () => void };
  /** Default true. */
  closeButton?: boolean;
  /** Default true; pass a node to swap the status icon. */
  icon?: boolean | ReactNode;
}

/** Toasts kept in the stack; older ones wait in the queue. */
export const MAX_VISIBLE = 5;

export const toastQueue = new ToastQueue<ToastContent>({ maxVisibleToasts: MAX_VISIBLE });

// Duration per Figma: 4 s, 6 s with an action, loading stays until closed.
const add = (content: ToastContent, options?: ToastOptions) =>
  toastQueue.add(content, {
    timeout: content.type === 'loading' ? undefined : content.action ? 6000 : 4000,
    ...options,
  });

const typed =
  (type: ToastType) => (title: ReactNode, rest?: Omit<ToastContent, 'type' | 'title'>, options?: ToastOptions) =>
    add({ ...rest, type, title }, options);

/** `toast('Saved')`, `toast.success('Sent', { description })`; mount `<ToastRegion />` once at the app root. */
export const toast = Object.assign(typed('default'), {
  success: typed('success'),
  warning: typed('warning'),
  danger: typed('danger'),
  loading: typed('loading'),
  close: (key: string) => toastQueue.close(key),
  clear: () => toastQueue.clear(),
});

const icons = { default: Info, success: CheckCircle, warning: Warning, danger: WarningCircle };

const iconColors: Record<ToastVariant, Record<Exclude<ToastType, 'loading'>, string>> = {
  surface: {
    default: 'text-icon-secondary',
    success: 'text-icon-status-success',
    warning: 'text-icon-status-warning',
    danger: 'text-icon-status-danger',
  },
  inverse: {
    default: 'text-icon-inverse',
    success: 'text-icon-status-inverse-success',
    warning: 'text-icon-status-inverse-warning',
    danger: 'text-icon-status-inverse-danger',
  },
};

export interface ToastRegionProps {
  queue?: ToastQueue<ToastContent>;
  'aria-label'?: string;
  className?: string;
  /** Height in px of your own bar at the bottom of the screen, so toasts sit above it. Tab Bar, Bottom Action Bar and the footers of Sheet and Drawer are taken into account by themselves. */
  bottomOffset?: number;
  /** Collapsed stack (newest in front, older ones peek out) that expands on hover or keyboard focus. Off = a plain list. Default true. */
  stacked?: boolean;
}

const MARGIN = 16;
const GAP = 8;
const PEEK = 10;

// A closed toast fades out and slides back down; with reduced motion it only fades. `LeavingQueue` removes it afterwards.
const leavingMotion =
  'pointer-events-none opacity-0! duration-(--duration-medium) ease-exit transition-[translate,scale,opacity] motion-reduce:transition-opacity';

/** One toast in the collapsed stack. Reports its height so the expanded offsets are exact. */
function StackItem({
  id,
  count,
  isLeaving,
  onHeight,
  children,
  ...place
}: {
  id: string;
  index: number;
  count: number;
  offset: number;
  isLeaving: boolean;
  onHeight: (id: string, h: number) => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // A leaving toast stays where it was while the others take its place.
  const last = useRef(place);
  if (!isLeaving) last.current = place;
  const { index, offset } = last.current;
  const front = index === 0;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => onHeight(id, el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [id, onHeight]);
  return (
    <div
      ref={ref}
      style={
        {
          // A leaving toast fades out above the one that takes its place.
          zIndex: 2 * (count - index) + (isLeaving ? 1 : 0),
          '--yc': `calc(${-index * PEEK}px + var(--leave, 0px))`,
          '--sc': 1 - index * 0.05,
          '--ye': `calc(${-offset}px + var(--leave, 0px))`,
        } as CSSProperties
      }
      className={cx(
        'absolute inset-x-0 bottom-0 origin-bottom translate-y-(--yc) scale-(--sc)',
        isLeaving
          ? cx(leavingMotion, '[--leave:16px] motion-reduce:[--leave:0px]')
          : 'transition-[translate,scale,opacity] duration-(--duration-slow) ease-enter starting:translate-y-16 starting:opacity-0 motion-reduce:transition-none',
        // Expanded = region hovered or focus inside. Class names are written out in full so Tailwind can see them.
        "before:absolute before:inset-x-0 before:top-full before:h-8 before:content-['']",
        'group-data-hovered/region:translate-y-(--ye) group-data-hovered/region:scale-100 group-has-focus-visible/region:translate-y-(--ye) group-has-focus-visible/region:scale-100',
        // Layers 4+ stay hidden until expanded; back layers are clipped to the front toast's height so taller ones do not poke out.
        index >= 3
          ? 'pointer-events-none opacity-0 group-data-hovered/region:pointer-events-auto group-data-hovered/region:opacity-100 group-has-focus-visible/region:pointer-events-auto group-has-focus-visible/region:opacity-100'
          : '',
        // Back layers while collapsed: the toast itself is cut to the front toast's height (its own shadow and hairline stay whole),
        // its content fades out and it dims a little, so the stack reads as cards behind one another instead of stacked outlines.
        !front
          ? cx(
              '[&>*]:max-h-(--hf) [&>*]:overflow-hidden [&>*]:brightness-[.82] [&>*]:transition-[filter,max-height] motion-reduce:[&>*]:transition-[filter] [&>*>*]:opacity-0 [&>*>*]:transition-opacity',
              'group-data-hovered/region:[&>*]:max-h-none group-data-hovered/region:[&>*]:brightness-100 group-data-hovered/region:[&>*>*]:opacity-100',
              'group-has-focus-visible/region:[&>*]:max-h-none group-has-focus-visible/region:[&>*]:brightness-100 group-has-focus-visible/region:[&>*>*]:opacity-100',
            )
          : '',
      )}
    >
      {children}
    </div>
  );
}

/** Mount once near the app root. Sits above a Tab Bar, a Bottom Action Bar and the footer of a Sheet or Drawer. Bottom center on small screens, bottom right from md up. A stack of up to 5, newest in front; hover or focus spreads it out. */
export function ToastRegion({
  queue = toastQueue,
  'aria-label': labelProp,
  stacked = true,
  bottomOffset = 0,
  className = '',
}: ToastRegionProps) {
  const translate = useMessages();
  const label = labelProp ?? translate('toast.region');
  const [heights, setHeights] = useState<Record<string, number>>({});
  const setHeight = (id: string, h: number) => setHeights((p) => (p[id] === h ? p : { ...p, [id]: h }));
  const shown = useMemo(() => new LeavingQueue(queue), [queue]);
  const subscribe = useCallback((fn: () => void) => shown.subscribe(fn), [shown]);
  const getToasts = () => shown.visibleToasts;
  const toasts = useSyncExternalStore(subscribe, getToasts, getToasts);
  const visible = toasts.filter((t) => !shown.isLeaving(t.key));
  const front = heights[(visible[0] ?? toasts[0])?.key] ?? 58;
  const region = useRef<HTMLDivElement>(null);
  const inset = Math.max(bottomOffset, useBottomInset(region, toasts.length > 0, MARGIN + front));
  return (
    <AriaToastRegion
      queue={shown}
      aria-label={label}
      ref={region}
      style={
        {
          '--toast-bottom': `${inset ? inset + GAP : MARGIN}px`,
          ...(stacked && { '--hf': `${front}px`, height: front }),
        } as CSSProperties
      }
      // Above page and overlays; toasts are the top layer.
      className={`group/region fixed bottom-(--toast-bottom) left-1/2 z-toast w-[min(360px,calc(100vw-32px))] -translate-x-1/2 outline-none md:right-16 md:left-auto md:translate-x-0 ${stacked ? '' : 'flex flex-col gap-8'} ${className}`}
    >
      {({ toast: t }) => {
        const isLeaving = shown.isLeaving(t.key);
        const index = visible.findIndex((x) => x.key === t.key);
        const offset = visible.slice(0, index).reduce((sum, x) => sum + (heights[x.key] ?? 58) + GAP, 0);
        const wrap = (node: ReactElement): ReactElement =>
          stacked ? (
            <StackItem
              id={t.key}
              index={index}
              count={visible.length}
              offset={offset}
              isLeaving={isLeaving}
              onHeight={setHeight}
            >
              {node}
            </StackItem>
          ) : (
            node
          );
        const {
          type = 'default',
          variant = 'surface',
          title,
          description,
          action,
          closeButton = true,
          icon = true,
        } = t.content;
        const inverse = variant === 'inverse';
        const Icon = type === 'loading' ? null : icons[type];
        return wrap(
          <AriaToast
            toast={t}
            className={cx(
              // Figma: pl-16 pr-12 py-12, centred, 58 px. Radius capped at half the two-line height (34 px): 1-2 lines stay a pill as in Figma, taller toasts get corners instead of an oval.
              'flex w-full items-center gap-12 rounded-[min(var(--shape-toast-container),34px)] py-12 pr-12 pl-16 shadow-3 outline-none',
              inverse
                ? 'bg-inverse text-inverse'
                : 'bg-overlay text-primary dark:shadow-[0_0_0_1px_var(--border-color-secondary),var(--shadow-3)]',
              isLeaving && !stacked
                ? cx(leavingMotion, 'translate-y-8 motion-reduce:translate-y-0')
                : 'transition-[opacity,translate] duration-(--duration-slow) ease-enter starting:translate-y-8 starting:opacity-0 motion-reduce:transition-none',
              'data-focus-visible:focus-ring',
            )}
          >
            {icon !== false && (
              <span
                aria-hidden
                className={`flex size-20 shrink-0 items-center justify-center [&_svg]:size-20 ${Icon ? iconColors[variant][type as Exclude<ToastType, 'loading'>] : ''}`}
              >
                {icon !== true ? icon : Icon ? <Icon /> : <Spinner size={20} />}
              </span>
            )}
            {/* The action goes under the text when the label leaves the text less than 80 px. */}
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-12 gap-y-4">
              <AriaToastContent className="flex min-w-0 grow basis-80 flex-col wrap-anywhere">
                <Text slot="title" className={`text-p2 font-medium ${inverse ? '' : 'text-primary'}`}>
                  {title}
                </Text>
                {description && (
                  <Text slot="description" className={`text-p2 ${inverse ? 'text-inverse/72' : 'text-secondary'}`}>
                    {description}
                  </Text>
                )}
              </AriaToastContent>
              {action && (
                <AriaButton
                  onPress={() => {
                    if (isLeaving) return;
                    action.onPress?.();
                    queue.close(t.key);
                  }}
                  className={`hit-area ml-auto inline-flex h-32 max-w-full min-w-0 cursor-default items-center rounded-(--shape-toast-action) px-12 text-p2 font-medium outline-none transition-[background-color,box-shadow] duration-(--duration-fast) ease-standard data-hovered:bg-state-hover data-pressed:bg-state-pressed data-focus-visible:focus-ring ${inverse ? 'text-link-inverse' : 'text-link-default'}`}
                >
                  <span className="truncate">{action.label}</span>
                </AriaButton>
              )}
            </div>
            {closeButton && (
              <CloseButton
                slot="close"
                size="sm"
                aria-label={translate('common.close')}
                className={inverse ? 'text-icon-inverse!' : ''}
              />
            )}
          </AriaToast>,
        );
      }}
    </AriaToastRegion>
  );
}
