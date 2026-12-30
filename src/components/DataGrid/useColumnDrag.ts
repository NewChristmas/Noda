import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';

/** The pointer goes this far before a press turns into a drag. */
const THRESHOLD = 5;
/** Close to an edge of the scroller the grid scrolls by itself. */
const EDGE = 40;
const MAX_SPEED = 12;

const between = (n: number, min: number, max: number) => Math.min(Math.max(n, min), Math.max(min, max));

interface UseColumnDragOptions {
  /** First and last place of a column, or nothing when it can't move. */
  range: (id: string) => { first: number; last: number } | undefined;
  /** Ids of the columns as they stand now. */
  ids: string[];
  onMove: (id: string, to: number) => void;
}

/**
 * Drags a column by its header with a mouse or a pen. A finger scrolls the grid instead: on a touch screen the menu of the
 * header moves the column. While a column is dragged, `ghost` follows the pointer and `line` stands where it would land;
 * both are placed directly, without rendering the grid again.
 */
export function useColumnDrag({ range, ids, onMove }: UseColumnDragOptions) {
  const wrapper = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const [dragged, setDragged] = useState<string>();
  const stop = useRef<() => void>(undefined);
  useEffect(() => () => stop.current?.(), []);

  const onPointerDown = (e: ReactPointerEvent) => {
    if (e.button !== 0 || e.ctrlKey || e.pointerType === 'touch' || stop.current) return;
    const target = e.target as Element;
    const head = target.closest<HTMLElement>('th[data-column]');
    const root = wrapper.current;
    const scroller = head?.closest('table')?.parentElement;
    // The menu button and the resize handle have a press of their own.
    if (!head || !root?.contains(head) || !scroller || target.closest('button, a, input, [data-resizable-direction]'))
      return;
    const id = head.dataset.column!;
    const reach = range(id);
    if (!reach) return;
    const from = ids.indexOf(id);
    const heads = ids.map((c) => root.querySelector<HTMLElement>(`th[data-column="${CSS.escape(c)}"]`)!);
    const start = { x: e.clientX, y: e.clientY };
    const grab = e.clientX - head.getBoundingClientRect().left;
    let x = e.clientX;
    let frame = 0;

    /** The place under the pointer: the column goes past a neighbour at its middle. */
    const place = () => {
      let to = reach.first;
      for (let i = reach.first; i <= reach.last; i++) {
        if (i === from) continue;
        const { left, width } = heads[i].getBoundingClientRect();
        if (x > left + width / 2) to++;
      }
      return to;
    };

    const draw = () => {
      const box = root.getBoundingClientRect();
      const view = scroller.getBoundingClientRect();
      // Pinned columns cover the start of the scroller.
      const pinned = heads.filter(
        (h, i) => i < reach.first && getComputedStyle(h).position === 'sticky' && h.style.left,
      );
      const left = Math.max(view.left, ...pinned.map((h) => h.getBoundingClientRect().right));
      const speed = x < left + EDGE ? x - left - EDGE : x > view.right - EDGE ? x - view.right + EDGE : 0;
      if (speed) scroller.scrollLeft += between(speed / 3, -MAX_SPEED, MAX_SPEED);

      const row = head.getBoundingClientRect();
      if (ghost.current) {
        const width = ghost.current.offsetWidth;
        const at = between(x - Math.min(grab, width - 16), view.left, view.right - width);
        ghost.current.style.transform = `translate(${at - box.left}px, ${row.top - box.top + 4}px)`;
        ghost.current.style.height = `${row.height - 8}px`;
        ghost.current.style.visibility = 'visible';
      }
      if (line.current) {
        const to = place();
        const edge = heads[to].getBoundingClientRect();
        const at = to > from ? edge.right : edge.left;
        const bottom = Math.min(
          head.closest('table')!.getBoundingClientRect().bottom,
          view.top + scroller.clientHeight,
        );
        line.current.style.transform = `translate(${between(at, left + 1, view.right - 1) - box.left - 1}px, ${row.top - box.top}px)`;
        line.current.style.height = `${bottom - row.top}px`;
        line.current.style.visibility = to === from ? 'hidden' : 'visible';
      }
      frame = requestAnimationFrame(draw);
    };

    const move = (ev: PointerEvent) => {
      x = ev.clientX;
      if (frame || Math.hypot(x - start.x, ev.clientY - start.y) < THRESHOLD) return;
      // The header is also a button that sorts: end its press, so that letting go does not sort.
      window.removeEventListener('pointercancel', cancel);
      head.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: ev.pointerId }));
      window.addEventListener('pointercancel', cancel);
      setDragged(id);
      frame = requestAnimationFrame(draw);
    };
    const end = () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', drop);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('blur', cancel);
      window.removeEventListener('keydown', key, true);
      stop.current = undefined;
      setDragged(undefined);
    };
    const drop = (ev: PointerEvent) => {
      const moved = frame !== 0;
      x = ev.clientX;
      const to = place();
      end();
      if (moved && to !== from) onMove(id, to);
    };
    const cancel = () => end();
    const key = (ev: KeyboardEvent) => {
      if (ev.key !== 'Escape' || !frame) return;
      // Only the drag ends, not the dialog around the grid.
      ev.preventDefault();
      ev.stopPropagation();
      end();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', drop);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('blur', cancel);
    window.addEventListener('keydown', key, true);
    stop.current = end;
  };

  return { wrapper, ghost, line, dragged, onPointerDown };
}
