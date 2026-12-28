import { Fragment, useState, type ReactNode } from 'react';
import type { Key } from 'react-aria-components';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucevias';
import { useTight } from '../../utils/useTight';
import { Checkbox } from '../Checkbox/Checkbox';
import { IconButton } from '../IconButton/IconButton';
import { ListBox, ListBoxItem } from '../ListBox/ListBox';
import { useMessages } from '../LocaleProvider/useMessages';
import { SearchField } from '../SearchField/SearchField';

export interface TransferItem {
  id: Key;
  /** Figma TransferItem "Label". */
  label: string;
  /** Figma TransferItem "Meta": secondary line. */
  meta?: ReactNode;
  /** Figma TransferItem "State = disabled": cannot be selected or moved. */
  isDisabled?: boolean;
}

export interface TransferListProps {
  /** Figma TransferList "Title". */
  title: string;
  items: TransferItem[];
  selectedKeys: Set<Key>;
  onSelectionChange: (keys: Set<Key>) => void;
  /** Figma TransferList "Search". */
  isSearchable?: boolean;
  searchPlaceholder?: string;
  /** Shown when the list (or the search) has no items: Figma TransferList "Empty". */
  emptyLabel?: ReactNode;
  isDisabled?: boolean;
}

/** One side of a transfer: select-all + title + count, optional search, the items. */
export function TransferList({
  title,
  items,
  selectedKeys,
  onSelectionChange,
  isSearchable = true,
  searchPlaceholder,
  emptyLabel,
  isDisabled,
}: TransferListProps) {
  const t = useMessages();
  const [query, setQuery] = useState('');
  const shown = items.filter((i) => i.label.toLowerCase().includes(query.trim().toLowerCase()));
  const selectable = shown.filter((i) => !i.isDisabled).map((i) => i.id);
  const picked = selectable.filter((k) => selectedKeys.has(k)).length;
  const all = selectable.length > 0 && picked === selectable.length;
  const toggleAll = (on: boolean) => {
    const next = new Set(selectedKeys);
    for (const k of selectable) {
      if (on) next.add(k);
      else next.delete(k);
    }
    onSelectionChange(next);
  };

  return (
    <section
      aria-label={title}
      className="flex h-360 w-280 max-w-full flex-col overflow-hidden rounded-(--shape-transfer-list-container) border border-secondary bg-primary"
    >
      <header className="flex items-center gap-8 px-16 py-8">
        <Checkbox
          size="sm"
          aria-label={t('transfer.selectAll', { list: title.toLowerCase() })}
          isSelected={all}
          isIndeterminate={picked > 0 && !all}
          isDisabled={isDisabled || selectable.length === 0}
          onChange={toggleAll}
        />
        <span className="flex-1 truncate text-p2 font-medium text-primary">{title}</span>
        <span className="text-p3 text-secondary">
          {selectedKeys.size} / {items.length}
        </span>
      </header>
      {isSearchable && (
        <div className="px-8 pb-8">
          <SearchField
            size="sm"
            aria-label={t('transfer.searchList', { list: title.toLowerCase() })}
            placeholder={searchPlaceholder ?? t('common.search')}
            value={query}
            onChange={setQuery}
            isDisabled={isDisabled}
            className="w-full"
          />
        </div>
      )}
      <div className="min-h-0 flex-1">
        <ListBox
          aria-label={title}
          size="sm"
          items={shown}
          selectionMode="multiple"
          selectedKeys={selectedKeys}
          onSelectionChange={(k) => onSelectionChange(k === 'all' ? new Set(selectable) : new Set(k))}
          disabledKeys={isDisabled ? shown.map((i) => i.id) : items.filter((i) => i.isDisabled).map((i) => i.id)}
          emptyLabel={emptyLabel === undefined ? t('transfer.empty') : emptyLabel}
          className="h-full [--pad:4px] [--radius-outer:var(--shape-transfer-list-container)]"
        >
          {(i) => (
            <ListBoxItem id={i.id} textValue={i.label} description={i.meta} className="min-h-36! nested-radius!">
              {i.label}
            </ListBoxItem>
          )}
        </ListBox>
      </div>
    </section>
  );
}

export interface TransferProps {
  /** Every item; those whose id is in `value` are in the target list. */
  items: TransferItem[];
  /** Ids in the target list. */
  value?: Key[];
  defaultValue?: Key[];
  onChange?: (ids: Key[]) => void;
  /** Titles of the source and target lists. */
  titles?: [string, string];
  /** Figma TransferList "Search" for both lists. */
  isSearchable?: boolean;
  /** Empty-state copy for the source and target lists. */
  emptyLabels?: [ReactNode, ReactNode];
  isDisabled?: boolean;
  className?: string;
}

/** Figma Transfer: a source and a target list with two move buttons between them. With less than 176 px per list they go one under the other. */
export function Transfer({
  items,
  value,
  defaultValue = [],
  onChange,
  titles: titlesProp,
  isSearchable = true,
  emptyLabels: emptyLabelsProp,
  isDisabled,
  className,
}: TransferProps) {
  const t = useMessages();
  const titles = titlesProp ?? [t('transfer.available'), t('transfer.selected')];
  const emptyLabels = emptyLabelsProp ?? [t('transfer.empty'), t('transfer.emptySelected')];
  const [row, room] = useTight<HTMLDivElement>();
  const stacked = room !== undefined;
  const [inner, setInner] = useState(defaultValue);
  const target = value ?? inner;
  const [sel, setSel] = useState<[Set<Key>, Set<Key>]>([new Set(), new Set()]);
  const [note, setNote] = useState('');
  const lists = [items.filter((i) => !target.includes(i.id)), items.filter((i) => target.includes(i.id))];

  const move = (from: 0 | 1) => {
    const ids = new Set(sel[from]);
    const next = from === 0 ? [...target, ...ids] : target.filter((k) => !ids.has(k));
    if (value === undefined) setInner(next);
    onChange?.(next);
    setSel(from === 0 ? [new Set(), sel[1]] : [sel[0], new Set()]);
    setNote(t('transfer.moved', { count: ids.size, list: titles[1 - from].toLowerCase() }));
  };
  // lucevias draws ArrowLeft pointing right and ArrowRight pointing left, so the buttons use them swapped.
  const setSide = (i: 0 | 1) => (k: Set<Key>) => setSel(i === 0 ? [k, sel[1]] : [sel[0], k]);

  return (
    <div
      ref={row}
      className={`flex max-w-full items-center gap-16 ${stacked ? 'w-full flex-col [&_section]:h-280 [&_section]:w-full' : '[&_section]:min-w-176'} ${className ?? ''}`}
    >
      {([0, 1] as const).map((i) => (
        <Fragment key={i}>
          <TransferList
            title={titles[i]}
            items={lists[i]}
            selectedKeys={sel[i]}
            onSelectionChange={setSide(i)}
            isSearchable={isSearchable}
            emptyLabel={emptyLabels[i]}
            isDisabled={isDisabled}
          />
          {i === 0 && (
            <div className={`flex gap-8 ${stacked ? '' : 'flex-col'}`}>
              <IconButton
                size="sm"
                variant="primary"
                icon={stacked ? <ArrowDown /> : <ArrowLeft />}
                aria-label={t('transfer.moveTo', { list: titles[1].toLowerCase() })}
                isDisabled={isDisabled || sel[0].size === 0}
                onPress={() => move(0)}
              />
              <IconButton
                size="sm"
                variant="primary"
                icon={stacked ? <ArrowUp /> : <ArrowRight />}
                aria-label={t('transfer.moveTo', { list: titles[0].toLowerCase() })}
                isDisabled={isDisabled || sel[1].size === 0}
                onPress={() => move(1)}
              />
            </div>
          )}
        </Fragment>
      ))}
      <span role="status" className="sr-only">
        {note}
      </span>
    </div>
  );
}
