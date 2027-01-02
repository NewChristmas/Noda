import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import { DotsSixVertical } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { isPart } from '../../utils/isPart';
import { useScrollStop } from '../../utils/useScrollStop';

export type ResizableOrientation = 'horizontal' | 'vertical';
export type ResizableHandleType = 'line' | 'drag' | 'pill' | 'handle';
export type ResizableHandleVariant = 'primary' | 'secondary' | 'tertiary';
export type ResizableSurface = 'primary' | 'secondary' | 'tertiary';

export interface ResizablePanelProps {
  /** Initial size in % of the group. Panels without one share the rest equally. */
  defaultSize?: number;
  /** Minimum size in %. */
  minSize?: number;
  /** Maximum size in %. */
  maxSize?: number;
  /** Lets the handle collapse the panel (Enter) to `collapsedSize`. */
  collapsible?: boolean;
  /** Size in px while collapsed, e.g. 56 for an icon rail. */
  collapsedSize?: number;
  /** Figma "Surface". */
  surface?: ResizableSurface;
  /** Figma "Slot": content, or a function that gets the collapsed state. */
  /** A function child gets the live state: `size` is the current share of the group in %, updated while dragging. */
  children?: ReactNode | ((state: { isCollapsed: boolean; size: number }) => ReactNode);
  className?: string;
  'aria-label'?: string;
}

export interface ResizableHandleProps {
  /** Figma "Type": the affordance on the boundary. */
  type?: ResizableHandleType;
  /** Figma "Variant": matches the surface the handle sits on. */
  variant?: ResizableHandleVariant;
  /** Figma "State = disabled". */
  isDisabled?: boolean;
  /** Same as `isDisabled`, under the Figma property name. */
  disabled?: boolean;
  'aria-label'?: string;
}

export interface ResizableProps {
  /** Figma "Layout": `horizontal` puts panels side by side, `vertical` stacks them. */
  orientation?: ResizableOrientation;
  /** Persists sizes (and collapsed panels) to `localStorage` under this id and restores them on mount. Storage errors are ignored. */
  autoSaveId?: string;
  /** Sizes in % after every change. */
  onResize?: (sizes: number[]) => void;
  /** `Resizable.Panel` and `Resizable.Handle`, alternating, as direct children. */
  children?: ReactNode;
  className?: string;
}

interface PanelCfg {
  defaultSize?: number;
  min: number;
  max: number;
  collapsible: boolean;
}
interface Group {
  orientation: ResizableOrientation;
  sizes: number[];
  collapsed: boolean[];
  cfg: PanelCfg[];
  el: React.RefObject<HTMLDivElement | null>;
  resize: (i: number, from: number[], delta: number) => void;
  setSizes: (s: number[]) => void;
  toggle: (i: number) => void;
}

const Ctx = createContext<Group | null>(null);
// Index of the panel a child belongs to; for a handle, the panel before it.
const Idx = createContext(0);

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Figma Resizable: panels separated by draggable, keyboard-operable handles. */
const storageKey = (id: string) => `noda-resizable:${id}`;
// Reads a saved { sizes, collapsed } of `n` panels; anything else (no window, bad JSON, blocked storage) is ignored.
function load(id: string | undefined, n: number): { sizes: number[]; collapsed: boolean[] } | null {
  if (!id || typeof window === 'undefined') return null;
  try {
    const v = JSON.parse(window.localStorage.getItem(storageKey(id)) ?? 'null');
    const ok = (a: unknown, t: string) => Array.isArray(a) && a.length === n && a.every((x) => typeof x === t);
    return v && ok(v.sizes, 'number') && ok(v.collapsed, 'boolean') ? v : null;
  } catch {
    return null;
  }
}

function ResizableGroup({
  orientation = 'horizontal',
  autoSaveId,
  onResize,
  children,
  className = '',
}: ResizableProps) {
  const el = useRef<HTMLDivElement>(null);
  const items = Children.toArray(children).filter(isValidElement) as ReactElement<ResizablePanelProps>[];
  const panels = items.filter((c) => isPart(c, ResizablePanel));
  const cfg: PanelCfg[] = panels.map((p) => ({
    defaultSize: p.props.defaultSize,
    min: p.props.minSize ?? 10,
    max: p.props.maxSize ?? 100,
    collapsible: !!p.props.collapsible,
  }));

  const initial = () => {
    const fixed = cfg.reduce((s, c) => s + (c.defaultSize ?? 0), 0);
    const free = cfg.filter((c) => c.defaultSize === undefined).length;
    return cfg.map((c) => c.defaultSize ?? (100 - fixed) / free);
  };
  const [sizes, setSizesState] = useState(initial);
  const [collapsed, setCollapsed] = useState(() => cfg.map(() => false));
  // Restore after mount (before paint), so server and client render the same markup.
  // biome-ignore lint/correctness/useExhaustiveDependencies: restores the saved layout once, on mount.
  useLayoutEffect(() => {
    const saved = load(autoSaveId, cfg.length);
    if (saved) {
      setSizesState(saved.sizes);
      setCollapsed(saved.collapsed);
    }
  }, [autoSaveId]);
  const save = (s: number[], c: boolean[]) => {
    if (!autoSaveId) return;
    try {
      window.localStorage.setItem(storageKey(autoSaveId), JSON.stringify({ sizes: s, collapsed: c }));
    } catch {
      /* storage full or blocked */
    }
  };
  const setSizes = (s: number[]) => {
    setSizesState(s);
    save(s, collapsed);
    onResize?.(s);
  };

  // Move the boundary after panel `i` by `delta` % from the sizes in `from`; the neighbour absorbs it.
  const resize = (i: number, from: number[], delta: number) => {
    if (collapsed[i] || collapsed[i + 1]) return;
    const total = from[i] + from[i + 1];
    const a = clamp(
      from[i] + delta,
      Math.max(cfg[i].min, total - cfg[i + 1].max),
      Math.min(cfg[i].max, total - cfg[i + 1].min),
    );
    const next = [...from];
    next[i] = a;
    next[i + 1] = total - a;
    setSizes(next);
  };
  const toggle = (i: number) => {
    const c = collapsed.map((v, j) => (j === i ? !v : v));
    setCollapsed(c);
    save(sizes, c);
  };

  let p = -1;
  const body = items.map((child, k) => {
    if (isPart(child, ResizablePanel)) p++;
    // A handle belongs to the panel before it.
    return (
      <Idx.Provider key={child.key ?? k} value={Math.max(p, 0)}>
        {child}
      </Idx.Provider>
    );
  });

  return (
    <Ctx.Provider value={{ orientation, sizes, collapsed, cfg, el, resize, setSizes, toggle }}>
      <div
        ref={el}
        data-orientation={orientation}
        className={`flex overflow-hidden rounded-(--shape-resizable-container) border border-secondary bg-primary ${orientation === 'horizontal' ? 'flex-row' : 'flex-col'} ${className}`}
      >
        {body}
      </div>
    </Ctx.Provider>
  );
}

const surfaces: Record<ResizableSurface, string> = {
  primary: 'bg-primary',
  secondary: 'bg-secondary',
  tertiary: 'bg-tertiary',
};

/** A region of the group. */
export function ResizablePanel({
  surface = 'primary',
  collapsedSize = 0,
  children,
  className = '',
  'aria-label': label,
}: ResizablePanelProps) {
  const g = useContext(Ctx)!;
  const i = useContext(Idx);
  const isCollapsed = g.collapsed[i];
  const ref = useRef<HTMLDivElement>(null);
  const tabIndex = useScrollStop(ref);
  const style: CSSProperties = isCollapsed ? { flex: `0 0 ${collapsedSize}px` } : { flex: `${g.sizes[i]} 1 0%` };
  return (
    <div
      ref={ref}
      tabIndex={tabIndex}
      role={label ? 'region' : undefined}
      aria-label={label}
      data-collapsed={isCollapsed || undefined}
      style={style}
      className={`min-h-0 min-w-0 overflow-auto outline-none focus-visible:focus-ring-inset ${surfaces[surface]} ${className}`}
    >
      {typeof children === 'function' ? children({ isCollapsed, size: g.sizes[i] }) : children}
    </div>
  );
}

const lineColor: Record<ResizableHandleVariant, string> = {
  primary: 'bg-(--border-color-secondary)',
  secondary: 'bg-(--border-color-primary)',
  tertiary: 'bg-(--border-color-strong)',
};

/** The separator between two panels. Drag it, or use the arrow keys. */
export function ResizableHandle({
  type = 'line',
  variant = 'primary',
  isDisabled,
  disabled,
  'aria-label': label,
}: ResizableHandleProps) {
  const t = useMessages();
  const g = useContext(Ctx)!;
  const i = useContext(Idx);
  const [dragging, setDragging] = useState(false);
  const start = useRef<{ at: number; sizes: number[]; weight: number; expanded?: boolean } | null>(null);
  const off = isDisabled ?? disabled;
  const row = g.orientation === 'horizontal';
  const [a, b] = [g.cfg[i], g.cfg[i + 1]];
  if (!b) return null;
  const total = g.sizes[i] + g.sizes[i + 1];
  const [lo, hi] = [Math.max(a.min, total - b.max), Math.min(a.max, total - b.min)];
  const pos = (e: { clientX: number; clientY: number }) => (row ? e.clientX : e.clientY);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (off || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = g.el.current!.getBoundingClientRect();
    // shortcut: % are taken of the group's length, so a collapsed rail or the 1 px handles shift it by a few px.
    start.current = {
      at: pos(e),
      sizes: g.sizes,
      weight: g.sizes.reduce((s, v) => s + v, 0) / (row ? rect.width : rect.height),
    };
    setDragging(true);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = start.current;
    if (!s) return;
    // Dragging a handle next to a collapsed panel expands it, then the drag continues from there.
    const c = g.collapsed[i] ? i : g.collapsed[i + 1] ? i + 1 : -1;
    if (c >= 0) {
      if (!s.expanded && Math.abs(pos(e) - s.at) > 3) {
        s.expanded = true;
        s.at = pos(e);
        g.toggle(c);
      }
      return;
    }
    g.resize(i, s.sizes, (pos(e) - s.at) * s.weight);
  };
  const end = () => {
    start.current = null;
    setDragging(false);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (off) return;
    const step = e.shiftKey ? 10 : 1;
    const [dec, inc] = row ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
    const target = { [dec]: g.sizes[i] - step, [inc]: g.sizes[i] + step, Home: lo, End: hi }[e.key];
    if (target !== undefined) g.resize(i, g.sizes, target - g.sizes[i]);
    else if (e.key === 'Enter') {
      const c = a.collapsible ? i : b.collapsible ? i + 1 : -1;
      if (c >= 0) g.toggle(c);
    } else return;
    e.preventDefault();
  };
  const reset = () => {
    if (off || a.defaultSize === undefined) return;
    g.resize(i, g.sizes, a.defaultSize - g.sizes[i]);
  };

  const accent = dragging
    ? 'bg-(--border-color-accent)'
    : `${lineColor[variant]} group-hover:bg-(--border-color-strong-hover)`;
  const thick = row ? 'w-1 self-stretch' : 'h-1 w-full';
  const center = 'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2';
  return (
    <div
      role="separator"
      aria-orientation={row ? 'vertical' : 'horizontal'}
      aria-label={label ?? t('resizable.label')}
      aria-valuenow={Math.round(g.sizes[i])}
      aria-valuemin={Math.round(lo)}
      aria-valuemax={Math.round(hi)}
      aria-disabled={off || undefined}
      tabIndex={off ? undefined : 0}
      data-dragging={dragging || undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={end}
      onPointerCancel={end}
      onKeyDown={onKeyDown}
      onDoubleClick={reset}
      className={`group relative shrink-0 touch-none outline-none ${thick} ${off ? 'cursor-default' : row ? 'cursor-col-resize' : 'cursor-row-resize'} focus-visible:focus-ring`}
    >
      {/* 8 px hit area around the 1 px line */}
      <span
        aria-hidden
        className={`absolute ${row ? 'inset-y-0 -inset-x-4 pointer-coarse:-inset-x-12' : 'inset-x-0 -inset-y-4 pointer-coarse:-inset-y-12'}`}
      />
      {type !== 'handle' && (
        <span
          aria-hidden
          className={`absolute inset-0 transition-colors duration-(--duration-fast) motion-reduce:transition-none ${off ? 'bg-(--border-color-disabled)' : accent}`}
        />
      )}
      {type === 'drag' && (
        <span
          aria-hidden
          className={`${center} grid place-items-center rounded-(--shape-resizable-handle-indicator-drag) bg-primary text-icon-tertiary ring-1 ring-inset ${row ? 'h-20 w-12' : 'h-12 w-20'} ${dragging ? 'ring-(--border-color-accent)' : 'ring-(--border-color-secondary)'}`}
        >
          <DotsSixVertical className={`size-12 ${row ? '' : 'rotate-90'}`} />
        </span>
      )}
      {(type === 'pill' || type === 'handle') && (
        <span
          aria-hidden
          className={`${center} ${type === 'pill' ? 'rounded-(--shape-resizable-handle-indicator-pill)' : 'rounded-(--shape-resizable-handle-indicator-handle)'} ${row ? 'h-32 w-6' : 'h-6 w-32'} ${dragging ? 'bg-accent' : type === 'pill' ? 'bg-inverse' : 'bg-(--border-color-strong)'}`}
        />
      )}
    </div>
  );
}

export const Resizable = Object.assign(ResizableGroup, { Panel: ResizablePanel, Handle: ResizableHandle });
