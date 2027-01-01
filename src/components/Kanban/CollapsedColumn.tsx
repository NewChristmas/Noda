import { useId, useRef, type RefObject } from 'react';
import { ArrowsOutLineHorizontal } from 'lucevias';
import { Button as AriaButton, useDrop } from 'react-aria-components';
import { cx } from '../../utils/cx';
import { DRAG_TYPE, droppedIds } from './drag';
import type { KanbanColumnData } from './Kanban';

export interface ColumnColor {
  dot: string;
  pill: string;
  count: string;
  tint: string;
}

interface CollapsedColumnProps {
  column: Pick<KanbanColumnData, 'title' | 'cards'>;
  color: ColumnColor;
  isTinted: boolean;
  rootRef: RefObject<HTMLDivElement | null>;
  onToggle: () => void;
  onDropCards: (ids: string[]) => void;
}

/** A folded column: one button as tall as the board that unfolds it. Cards dropped on it go to the end of the column. */
export function CollapsedColumn({ column, color, isTinted, rootRef, onToggle, onDropCards }: CollapsedColumnProps) {
  const titleId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { dropProps, dropButtonProps, isDropTarget } = useDrop({
    ref: buttonRef,
    hasDropButton: true,
    getDropOperation: (types) => (types.has(DRAG_TYPE) ? 'move' : 'cancel'),
    onDrop: async (e) => onDropCards(await droppedIds(e.items)),
  });
  return (
    <div
      ref={rootRef}
      role="group"
      aria-labelledby={titleId}
      className="flex w-48 shrink-0 self-stretch"
      {...dropProps}
    >
      <h2 id={titleId} className="m-0 flex flex-1 text-p2 font-medium">
        <AriaButton
          {...dropButtonProps}
          ref={buttonRef}
          data-fold
          aria-expanded={false}
          onPress={onToggle}
          className={cx(
            'flex flex-1 cursor-default flex-col items-center gap-8 rounded-(--shape-kanban-column-container) border border-dashed px-8 pt-16 pb-16 outline-none',
            'transition-[background-color,border-color] duration-(--duration-fast) data-hovered:state-hover data-pressed:state-pressed data-focus-visible:focus-ring motion-reduce:transition-none',
            isDropTarget
              ? 'border-accent bg-accent-subtle text-primary'
              : cx('border-transparent', isTinted ? color.tint : 'bg-secondary text-primary'),
          )}
        >
          <ArrowsOutLineHorizontal aria-hidden className="size-16 shrink-0 text-icon-secondary" />
          <span aria-hidden className={`mt-8 size-8 shrink-0 rounded-full ${color.dot}`} />
          <span className="max-h-240 truncate [writing-mode:vertical-rl]">{column.title}</span>{' '}
          <span className={`text-c1 font-normal ${isTinted ? color.count : 'text-secondary'}`}>
            {column.cards.length}
          </span>
        </AriaButton>
      </h2>
    </div>
  );
}
