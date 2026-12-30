import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import type { Key, PressEvent } from 'react-aria-components';
import { Menu, MenuItem, MenuPopover } from './Menu';

/** A pointer that travelled less than this pressed the grip; further than this, it dragged. */
export const DRAG_SLOP = 4;

/** The keyboard and screen readers go into a menu to its first item; a finger or a mouse has yet to choose. */
export const isWithoutPointer = (e: PressEvent) => e.pointerType === 'keyboard' || e.pointerType === 'virtual';

export interface MoveMenuItem {
  id: string;
  label: string;
  icon?: ReactNode;
  isDisabled?: boolean;
}

export interface MoveMenuProps {
  /** Name of the menu, for a screen reader: what is being moved. */
  label: string;
  items: MoveMenuItem[];
  onAction: (id: Key) => void;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  /** What the menu stands next to. */
  triggerRef: RefObject<Element | null>;
  /** Stays open for several steps in a row. */
  keepOpen?: boolean;
  /** Starts on the first item, see `isWithoutPointer`. */
  focusFirst?: boolean;
  /** What gets the focus when the menu has left the page; by default the trigger. */
  returnFocusTo?: () => HTMLElement | null;
}

/**
 * A press from a screen reader on a phone doesn't focus the button, and a moved thing may have a new one, so React Aria has
 * nothing to give the focus back to. This does it, a few frames after the menu is gone, if nobody else has.
 */
function ReturnFocus({ to }: { to: () => HTMLElement | null }) {
  const latest = useRef(to);
  latest.current = to;
  useEffect(
    () => () => {
      const wait = (frames: number) => {
        if (frames > 0) return requestAnimationFrame(() => wait(frames - 1));
        const { activeElement, body } = document;
        if (!activeElement || activeElement === body) latest.current()?.focus({ preventScroll: true });
      };
      wait(3);
    },
    [],
  );
  return null;
}

/**
 * The other way to drag something: a menu with the places it can go to. A screen reader on a phone takes the drag for
 * itself, so this is the only way there. Internal: List View, Prompt Input and Agenda open it.
 */
export function MoveMenu({ label, items, onAction, keepOpen, focusFirst, returnFocusTo, ...popover }: MoveMenuProps) {
  return (
    <MenuPopover {...popover} trigger="MenuTrigger" aria-label={label} placement="bottom end">
      <ReturnFocus to={returnFocusTo ?? (() => popover.triggerRef.current as HTMLElement | null)} />
      <Menu
        aria-label={label}
        autoFocus={focusFirst ? 'first' : true}
        onAction={onAction}
        shouldCloseOnSelect={!keepOpen}
        onClose={() => popover.onOpenChange(false)}
      >
        {items.map(({ id, label: text, icon, isDisabled }) => (
          <MenuItem key={id} id={id} startContent={icon} isDisabled={isDisabled} textValue={text}>
            {text}
          </MenuItem>
        ))}
      </Menu>
    </MenuPopover>
  );
}
