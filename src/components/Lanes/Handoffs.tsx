import { useLayoutEffect, useState, type RefObject } from 'react';
import { cx } from '../../utils/cx';
import { handoffPath, type Box } from './layout';

export interface LanesHandoff {
  /** `id` of the item that passed the work on. */
  from: string;
  /** `id` of the item that took it. */
  to: string;
}

interface Line extends LanesHandoff {
  d: string;
  tip: string;
}

/** Lines between the items, drawn under them. They are measured on the page, because names and large text change the rows. */
export function Handoffs({
  container,
  handoffs,
  activeId,
}: {
  container: RefObject<HTMLDivElement | null>;
  handoffs: LanesHandoff[];
  activeId?: string;
}) {
  const [lines, setLines] = useState<Line[]>([]);

  const measure = () => {
    const root = container.current;
    if (!root) return;
    const zero = root.getBoundingClientRect();
    const boxes = new Map<string | undefined, Box>();
    for (const el of root.querySelectorAll<HTMLElement>('[data-lanes-item]')) {
      const { left, right, top, bottom } = el.getBoundingClientRect();
      boxes.set(el.dataset.lanesItem, {
        left: left - zero.left,
        right: right - zero.left,
        top: top - zero.top,
        bottom: bottom - zero.top,
      });
    }
    const next = handoffs.flatMap(({ from, to }) => {
      const [a, b] = [boxes.get(from), boxes.get(to)];
      const d = a && b && handoffPath(a, b);
      if (!d) return [];
      const y = (b.top + b.bottom) / 2;
      return [{ from, to, d, tip: `M${b.left - 4} ${y - 4}L${b.left} ${y}L${b.left - 4} ${y + 4}` }];
    });
    setLines((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next));
  };

  // After every render: an item that goes on grows with the time.
  useLayoutEffect(measure);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `measure` reads only the page and the handoffs.
  useLayoutEffect(() => {
    if (!container.current) return;
    const observer = new ResizeObserver(measure);
    observer.observe(container.current);
    return () => observer.disconnect();
  }, [container, handoffs]);

  const isOfActive = ({ from, to }: LanesHandoff) => from === activeId || to === activeId;
  const hasActive = lines.some(isOfActive);

  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 -z-1 size-full overflow-visible">
      {lines.map((line) => (
        <path
          key={`${line.from} ${line.to}`}
          data-lanes-handoff={`${line.from} ${line.to}`}
          d={line.d + line.tip}
          fill="none"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cx(
            'transition-[stroke,opacity] duration-(--duration-fast) ease-standard',
            isOfActive(line) ? 'stroke-(--color-icon-primary)' : 'stroke-(--color-icon-tertiary)',
            hasActive && !isOfActive(line) && 'opacity-40',
          )}
        />
      ))}
    </svg>
  );
}
