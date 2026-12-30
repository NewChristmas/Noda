import type { ReactNode } from 'react';
import type { SortDescriptor } from 'react-aria-components';
import { ArrowDown, ArrowLeft, ArrowLineLeft, ArrowLineRight, ArrowRight, ArrowUp, DotsThreeVertical } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { IconButton } from '../IconButton/IconButton';
import { Menu, MenuItem, MenuPopover, MenuSection, MenuSeparator, MenuTrigger } from '../Menu/Menu';

export interface ColumnMenuProps {
  /** Name of the column, for the label of the button. */
  column: string;
  sort?: { direction?: SortDescriptor['direction']; onChange: (direction: SortDescriptor['direction']) => void };
  /** Where the column stands and the first and last place it can take. */
  move?: { at: number; first: number; last: number; onMove: (to: number) => void };
  /** Menu items of the app. */
  children?: ReactNode;
}

/** The menu of a column header: sorting, moving the column and the items of the app. */
export function ColumnMenu({ column, sort, move, children }: ColumnMenuProps) {
  const t = useMessages();
  const atStart = !move || move.at === move.first;
  const atEnd = !move || move.at === move.last;
  return (
    <MenuTrigger>
      <IconButton
        variant="ghost"
        size="sm"
        aria-label={t('dataGrid.columnMenu', { column })}
        icon={<DotsThreeVertical />}
        className="size-24! aria-expanded:bg-state-hover [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within/col:opacity-100 [@media(hover:hover)]:group-hover/col:opacity-100 [@media(hover:hover)]:group-data-focus-visible/col:opacity-100 [@media(hover:hover)]:aria-expanded:opacity-100"
      />
      <MenuPopover placement="bottom end" offset={4}>
        <Menu size="sm">
          {sort && (
            <MenuSection
              aria-label={t('dataGrid.sort')}
              selectionMode="single"
              disallowEmptySelection
              selectedKeys={sort.direction ? [sort.direction] : []}
              onSelectionChange={(keys) => {
                const [direction] = keys as Set<SortDescriptor['direction']>;
                if (direction && direction !== sort.direction) sort.onChange(direction);
              }}
            >
              <MenuItem id="ascending" startContent={<ArrowUp />}>
                {t('dataGrid.sortAscending')}
              </MenuItem>
              <MenuItem id="descending" startContent={<ArrowDown />}>
                {t('dataGrid.sortDescending')}
              </MenuItem>
            </MenuSection>
          )}
          {sort && move && <MenuSeparator />}
          {move && (
            <>
              <MenuItem
                startContent={<ArrowLeft />}
                shortcut="Alt + ←"
                isDisabled={atStart}
                onAction={() => move.onMove(move.at - 1)}
              >
                {t('dataGrid.moveLeft')}
              </MenuItem>
              <MenuItem
                startContent={<ArrowRight />}
                shortcut="Alt + →"
                isDisabled={atEnd}
                onAction={() => move.onMove(move.at + 1)}
              >
                {t('dataGrid.moveRight')}
              </MenuItem>
              <MenuItem startContent={<ArrowLineLeft />} isDisabled={atStart} onAction={() => move.onMove(move.first)}>
                {t('dataGrid.moveStart')}
              </MenuItem>
              <MenuItem startContent={<ArrowLineRight />} isDisabled={atEnd} onAction={() => move.onMove(move.last)}>
                {t('dataGrid.moveEnd')}
              </MenuItem>
            </>
          )}
          {(sort || move) && children && <MenuSeparator />}
          {children}
        </Menu>
      </MenuPopover>
    </MenuTrigger>
  );
}
