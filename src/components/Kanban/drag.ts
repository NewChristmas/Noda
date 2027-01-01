import type { DropItem } from 'react-aria-components';

export const DRAG_TYPE = 'kanban-card';

/** The ids of the cards in a drop. */
export const droppedIds = (items: DropItem[]) =>
  Promise.all(items.filter((i) => i.kind === 'text').map((i) => i.getText(DRAG_TYPE)));
