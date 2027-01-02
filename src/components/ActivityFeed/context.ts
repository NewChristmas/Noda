import { createContext, type RefObject } from 'react';

interface ItemContextValue {
  isUndone: boolean;
  /** The sentence of the event: it tells one “Undo” from another. */
  sentenceId?: string;
  /** “Undone” next to the time: takes the focus when the button goes. */
  undoneRef?: RefObject<HTMLSpanElement | null>;
}

/** What an event tells the `ActivityFeedUndo` inside it. */
export const ItemContext = createContext<ItemContextValue>({ isUndone: false });
