import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { flushSync } from 'react-dom';
import {
  CollectionRendererContext,
  DefaultCollectionRenderer,
  type CollectionRenderer,
  type Key,
} from 'react-aria-components';
import { rowsInView, rowTops } from './rowsInView';

/** Lists up to this long are drawn whole: that is fast enough, and the browser's own search and print see every row. */
export const WHOLE_UP_TO = 100;

type Branch = ComponentProps<CollectionRenderer['CollectionBranch']>;
type Root = ComponentProps<CollectionRenderer['CollectionRoot']>;
type Collection = Branch['collection'];
type Row = Branch['parent'];

export const isLong = (collection: { size: number }) => collection.size > WHOLE_UP_TO;

interface Part {
  nodes: Row[];
  places: Map<Key, number>;
  tops: Float64Array;
}

/** What the rows of one list know together. Written by the part that draws them, read by the list and the keyboard. */
export class RowWindow {
  /** The list itself. */
  root: { readonly current: HTMLElement | null } = { current: null };
  /** Rows drawn now. */
  elements = new Map<Key, HTMLElement>();
  /** Groups of rows, by the key of their section. A list without sections is one group. */
  parts = new Map<Key | null, Part>();
  heights = new Map<Key, number>();
  /** The height of a row nobody has seen yet: the average of the first rows drawn. */
  estimate = 0;
  /** A row that stays drawn while it is dragged. */
  held: Key | null = null;

  /** Keys of the rows in the group of this one, also of those not drawn. Nothing when the list is short. */
  siblings(key: Key): Key[] | undefined {
    for (const part of this.parts.values())
      if (part.places.has(key)) return part.nodes.filter((node) => node.type === 'item').map((node) => node.key);
  }

  measure() {
    let changed = false;
    let sum = 0;
    for (const [key, el] of this.elements) {
      const whole = el.offsetHeight;
      const exact = el.getBoundingClientRect().height;
      // The exact height also counts a scale, of a lifted row or of a dialog that is opening.
      const height = Math.abs(exact - whole) < 1 ? exact : whole;
      sum += height;
      if (!height || Math.abs((this.heights.get(key) ?? 0) - height) < 0.1) continue;
      this.heights.set(key, height);
      changed = true;
    }
    if (!this.estimate && sum) this.estimate = sum / this.elements.size;
    return changed;
  }

  // The rest is the layout delegate of React Aria: how far Page Up and Page Down go.

  getItemRect(key: Key) {
    const root = this.root.current;
    const el = this.elements.get(key) ?? root?.querySelector<HTMLElement>(`[data-key="${CSS.escape(String(key))}"]`);
    if (!root) return null;
    const box = root.getBoundingClientRect();
    const left = box.left + root.clientLeft - root.scrollLeft;
    const top = box.top + root.clientTop - root.scrollTop;
    if (el) {
      const rect = el.getBoundingClientRect();
      return { x: rect.left - left, y: rect.top - top, width: rect.width, height: rect.height };
    }
    for (const part of this.parts.values()) {
      const at = part.places.get(key);
      if (at === undefined) continue;
      // From a row of the same group that is drawn.
      for (const [other, drawn] of this.elements) {
        const from = part.places.get(other);
        if (from === undefined) continue;
        const rect = drawn.getBoundingClientRect();
        const y = rect.top - top + part.tops[at] - part.tops[from];
        return { x: rect.left - left, y, width: rect.width, height: part.tops[at + 1] - part.tops[at] };
      }
    }
    return null;
  }

  getContentSize() {
    const root = this.root.current;
    return { width: root?.scrollWidth ?? 0, height: root?.scrollHeight ?? 0 };
  }

  getVisibleRect() {
    const root = this.root.current;
    if (!root) return { x: 0, y: 0, width: 0, height: 0 };
    let height = root.clientHeight;
    // A long table scrolls in a box around it or with the page, so a page is what shows of it.
    if (this.parts.size) {
      const view = viewOf(root);
      height = Math.min(height, Math.max(view.bottom - view.top, 1));
    }
    return { x: root.scrollLeft, y: root.scrollTop, width: root.clientWidth, height };
  }
}

/** The part of the screen in which the children of the element can show. */
function viewOf(el: Element) {
  let top = 0;
  let bottom = window.innerHeight;
  for (let box: Element | null = el; box && box !== document.body; box = box.parentElement) {
    if (getComputedStyle(box).overflowY === 'visible') continue;
    const rect = box.getBoundingClientRect();
    top = Math.max(top, rect.top);
    bottom = Math.min(bottom, rect.bottom);
  }
  return { top, bottom };
}

const WindowContext = createContext<{ rows: RowWindow; kept?: Set<Key> | null } | null>(null);
const RowContext = createContext<{ index: number; register: (el: HTMLElement | null) => void } | null>(null);

/** What the element of a row (its `render`) adds to its own props. In a short list, nothing. */
export function useWindowedRow(ref: Ref<HTMLElement>) {
  const row = useContext(RowContext);
  const register = row?.register;
  const both = useMemo(() => {
    if (!register) return ref;
    return (el: HTMLElement | null) => {
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
      register(el);
    };
  }, [ref, register]);
  return { ref: both as Ref<never>, ...(row && { 'aria-rowindex': row.index }) };
}

function Rows({
  collection,
  parent,
  rows,
  kept,
}: Omit<Branch, 'parent'> & { parent?: Row; rows: RowWindow; kept?: Set<Key> | null }) {
  const group = parent?.key ?? null;
  const isTable = parent?.type === 'tablebody';
  const nodes = useMemo(
    () => [...(group === null ? collection : (collection.getChildren?.(group) ?? []))],
    [collection, group],
  );
  const places = useMemo(() => new Map(nodes.map((node, i) => [node.key, i])), [nodes]);
  const before = useMemo(() => (group === null ? 0 : rowsBefore(collection, group)), [collection, group]);
  const [range, setRange] = useState({ start: 0, end: 20 });
  const [version, setVersion] = useState(0);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `version` says that the measured heights have changed.
  const tops = useMemo(
    () => rowTops(nodes.map((node) => rows.heights.get(node.key) ?? (rows.estimate || 48))),
    [nodes, rows, version],
  );
  const gaps = useRef(new Map<Element, number>());

  const update = useCallback(
    (sync?: boolean) => {
      const [gap] = gaps.current;
      if (!gap) return;
      const [el, from] = gap;
      const view = viewOf(el.parentElement as Element);
      const zero = el.getBoundingClientRect().top - tops[from];
      const apply = () => setRange((now) => rowsInView(tops, view.top - zero, view.bottom - zero, now));
      // Before the browser paints, so that a fast scroll shows rows and not an empty card.
      sync ? flushSync(apply) : apply();
    },
    [tops],
  );

  useLayoutEffect(() => {
    rows.parts.set(group, { nodes, places, tops });
    return () => void rows.parts.delete(group);
  }, [rows, group, nodes, places, tops]);
  useLayoutEffect(() => {
    if (rows.measure()) setVersion((v) => v + 1);
  });
  useLayoutEffect(() => update(), [update]);

  const latest = useRef(update);
  useLayoutEffect(() => {
    latest.current = update;
  }, [update]);
  // An empty place that comes into view without scrolling: the list got taller, or something above it got shorter.
  const observer = useRef<IntersectionObserver>(undefined);
  useLayoutEffect(() => {
    const onScroll = (e: Event) => {
      const [el] = gaps.current.keys();
      if (el && (e.target as Node).contains(el)) latest.current(true);
    };
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    observer.current = new IntersectionObserver((seen) => seen.some((s) => s.isIntersecting) && latest.current());
    for (const el of gaps.current.keys()) observer.current.observe(el);
    return () => {
      document.removeEventListener('scroll', onScroll, { capture: true });
      observer.current?.disconnect();
    };
  }, []);

  const drawn = useMemo(() => new WeakMap<Row, ReactElement>(), []);
  const draw = (node: Row, i: number) => {
    let element = drawn.get(node);
    if (!element) {
      const register = (el: HTMLElement | null) => {
        if (el) rows.elements.set(node.key, el);
        else rows.elements.delete(node.key);
      };
      element = (
        <RowContext.Provider key={node.key} value={{ index: before + i + 1, register }}>
          {node.render?.(node)}
        </RowContext.Provider>
      );
      drawn.set(node, element);
    }
    return element;
  };

  // The focused row stays, or the focus would be lost. A focused cell counts as its row.
  const extra = new Set<number>();
  for (const key of [...(kept ?? []), rows.held]) {
    let node = key === null ? null : collection.getItem(key);
    while (node && !places.has(node.key)) node = node.parentKey == null ? null : collection.getItem(node.parentKey);
    if (node) extra.add(places.get(node.key)!);
  }
  const start = Math.min(range.start, nodes.length);
  const end = Math.min(range.end, nodes.length);
  const shown = [...extra].filter((i) => i < start || i >= end);
  // The heading of a section.
  if (start > 0 && nodes[0].type !== 'item' && !extra.has(0)) shown.push(0);
  for (let i = start; i < end; i++) shown.push(i);
  shown.sort((a, b) => a - b);

  const content: ReactNode[] = [];
  const columns = (collection as Collection & { columnCount?: number }).columnCount;
  const gap = (from: number, to: number) => {
    if (from === to) return;
    const height = tops[to] - tops[from];
    let mine: HTMLElement | null = null;
    const ref = (el: HTMLElement | null) => {
      if (el) {
        gaps.current.set(el, from);
        observer.current?.observe(el);
      } else if (mine) {
        gaps.current.delete(mine);
        observer.current?.unobserve(mine);
      }
      mine = el;
    };
    if (!isTable) {
      content.push(<div key={`gap-${content.length}`} ref={ref} aria-hidden className="shrink-0" style={{ height }} />);
      return;
    }
    // As many elements, even or odd, as rows are left out: the stripes stay on the same rows.
    if ((to - from) % 2 === 0) content.push(<tr key={`even-${from}`} aria-hidden />);
    content.push(
      <tr key={`gap-${content.length}`} ref={ref} aria-hidden>
        <td colSpan={columns} className="bg-primary! p-0" style={{ height }} />
      </tr>,
    );
  };
  let next = 0;
  for (const i of shown) {
    gap(next, i);
    content.push(draw(nodes[i], i));
    next = i + 1;
  }
  gap(next, nodes.length);
  return content;
}

/** Rows in the sections above this one, with their headings. Without a section, all of them: `aria-rowcount`. */
export function rowsBefore(collection: Collection, group?: Key) {
  let count = 0;
  for (const part of collection) {
    if (part.key === group) break;
    if (part.type === 'tableheader' || part.type === 'item') count += 1;
    else for (const _ of collection.getChildren?.(part.key) ?? []) count += 1;
  }
  return count;
}

function CollectionRoot(props: Root) {
  const { collection, persistedKeys, scrollRef } = props;
  const rows = useContext(WindowContext)?.rows;
  const context = useMemo(() => rows && { rows, kept: persistedKeys }, [rows, persistedKeys]);
  if (rows && scrollRef) rows.root = scrollRef;
  if (!rows || !context || !isLong(collection)) return <DefaultCollectionRenderer.CollectionRoot {...props} />;
  const [first] = collection;
  return first?.type === 'item' ? (
    <Rows collection={collection} rows={rows} kept={persistedKeys} />
  ) : (
    <WindowContext.Provider value={context}>
      <DefaultCollectionRenderer.CollectionRoot {...props} />
    </WindowContext.Provider>
  );
}

function CollectionBranch(props: Branch) {
  const { collection, parent } = props;
  const context = useContext(WindowContext);
  const isGroup = parent.type === 'tablebody' || parent.type === 'section';
  return context && isGroup && isLong(collection) ? (
    <Rows collection={collection} parent={parent} {...context} />
  ) : (
    <DefaultCollectionRenderer.CollectionBranch {...props} />
  );
}

/**
 * Around a React Aria Table or GridList: of a long list only the rows in view are on the page, with empty space in place
 * of the others. They stay normal elements in the normal flow, so sticky cells, column widths and CSS work as before.
 */
export function WindowedRows({ rows, isOff, children }: { rows: RowWindow; isOff?: boolean; children: ReactNode }) {
  const renderer = useMemo(
    () => (isOff ? DefaultCollectionRenderer : { layoutDelegate: rows, CollectionRoot, CollectionBranch }),
    [rows, isOff],
  );
  const context = useMemo(() => ({ rows }), [rows]);
  return (
    <WindowContext.Provider value={context}>
      <CollectionRendererContext.Provider value={renderer}>{children}</CollectionRendererContext.Provider>
    </WindowContext.Provider>
  );
}
