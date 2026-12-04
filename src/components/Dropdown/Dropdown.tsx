import { createContext, useContext, type ReactNode } from 'react';
import { MenuTrigger, type MenuTriggerProps } from 'react-aria-components';
import { Menu as BaseMenu, MenuPopover, type MenuProps } from '../Menu/Menu';

export type DropdownPlacement = 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';

const PlacementContext = createContext<DropdownPlacement>('bottom-start');

export interface DropdownProps extends MenuTriggerProps {
  /** Figma "Placement": the side of the trigger and the edge it aligns to. It flips near the viewport edge. */
  placement?: DropdownPlacement;
}

function DropdownRoot({ placement = 'bottom-start', ...props }: DropdownProps) {
  return (
    <PlacementContext.Provider value={placement}>
      <MenuTrigger {...props} />
    </PlacementContext.Provider>
  );
}

/** Figma "Slot": any Button or IconButton. */
function Trigger({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

/** Figma "Menu": a `Menu` in its popover. Put `MenuItem`, `MenuSection` and `MenuSeparator` inside. */
function Menu<T extends object>(props: MenuProps<T>) {
  const placement = useContext(PlacementContext);
  return (
    <MenuPopover placement={placement.replace('-', ' ') as 'bottom start'} offset={4}>
      <BaseMenu {...props} />
    </MenuPopover>
  );
}

/** A Menu opened by a button: `<Dropdown><Dropdown.Trigger><Button/></Dropdown.Trigger><Dropdown.Menu>…</Dropdown.Menu></Dropdown>`. */
export const Dropdown = Object.assign(DropdownRoot, { Trigger, Menu });
