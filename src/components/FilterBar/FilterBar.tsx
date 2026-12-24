import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Dialog } from 'react-aria-components';
import { CaretDown, Funnel } from 'lucevias';
import { Badge } from '../Badge/Badge';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { ListBox, ListBoxItem } from '../ListBox/ListBox';
import { useMessages } from '../LocaleProvider/useMessages';
import { PopoverSurface, PopoverTrigger } from '../Popover/Popover';
import { Sheet, SheetTrigger } from '../Sheet/Sheet';
import { Tag, TagGroup } from '../TagGroup/TagGroup';
import { cx } from '../../utils/cx';

export interface FilterBarOption {
  id: string;
  label: string;
  /** An icon before the label. */
  startContent?: ReactNode;
}

export interface FilterBarFilter {
  id: string;
  /** The name of the filter: "Status". */
  label: string;
  options: FilterBarOption[];
  /** `multiple` by default. With `single`, picking an option closes the list, and picking it again clears it. */
  selectionMode?: 'single' | 'multiple';
}

/** Ids of the picked options by filter id. A filter with nothing picked is left out, so `{}` means no filters. */
export type FilterBarValue = Record<string, string[]>;

export interface FilterBarProps {
  filters: FilterBarFilter[];
  value?: FilterBarValue;
  defaultValue?: FilterBarValue;
  onChange?: (value: FilterBarValue) => void;
  /** A `SearchField`. Clearing the filters leaves the search as it is. */
  search?: ReactNode;
  /** Controls that always stay in view, such as a Segmented Control. On a phone they take their own row. */
  children?: ReactNode;
  /** At the end of the row: export, view settings. */
  actions?: ReactNode;
  /** How many items match. Read out when it changes, and shown on the button that closes the filters on a phone. */
  resultCount?: number;
  /** Puts the filters behind one button that opens a Sheet. By default on screens narrower than 768 px. */
  isCompact?: boolean;
  /** Name of the group. Defaults to "Filters". */
  'aria-label'?: string;
  className?: string;
}

const QUERY = '(max-width: 767px)';
const subscribe = (onChange: () => void) => {
  const media = matchMedia(QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
};
/** The server renders the wide layout. */
const useIsNarrow = () =>
  useSyncExternalStore(
    subscribe,
    () => matchMedia(QUERY).matches,
    () => false,
  );

/** The search takes the corners of the buttons it shares the row with. */
const searchShape = '[&_[role=group]]:rounded-(--shape-input-container)';

type Pick = (filter: FilterBarFilter, ids: string[]) => void;

/** Ids from a React Aria selection, in the order of the options. */
const picked = (filter: FilterBarFilter, keys: 'all' | Set<unknown>) =>
  filter.options.filter((o) => keys === 'all' || keys.has(o.id)).map((o) => o.id);

/** One filter as a button with a list of options. */
function FilterMenu({ filter, ids, onPick }: { filter: FilterBarFilter; ids: string[]; onPick: Pick }) {
  const t = useMessages();
  const mode = filter.selectionMode ?? 'multiple';
  return (
    <PopoverTrigger>
      {/* The caret is small: 8 px of padding puts it as far from the edge as from the label. */}
      <Button variant="outline" data-filter-trigger="" className="pe-8!">
        {filter.label}
        {ids.length > 0 && (
          <Badge size="sm" color="accent" className="min-w-20 enter-pop">
            <span aria-hidden>{ids.length}</span>
            <span className="sr-only">{t('common.selectedCount', { count: ids.length })}</span>
          </Badge>
        )}
        <CaretDown
          aria-hidden
          className="size-16! text-icon-secondary transition-[rotate] duration-(--duration-medium) ease-standard in-aria-expanded:rotate-180 motion-reduce:transition-none"
        />
      </Button>
      <PopoverSurface
        placement="bottom start"
        showArrow={false}
        offset={8}
        className="min-w-200 rounded-(--shape-list-box-container)!"
      >
        <Dialog aria-label={filter.label} className="outline-none">
          {({ close }) => (
            <ListBox
              aria-label={filter.label}
              autoFocus
              // Escape closes the list and keeps the picked options.
              escapeKeyBehavior="none"
              selectionMode={mode}
              selectedKeys={ids}
              onSelectionChange={(keys) => {
                onPick(filter, picked(filter, keys));
                if (mode === 'single') close();
              }}
            >
              {filter.options.map((o) => (
                <ListBoxItem key={o.id} id={o.id} startContent={o.startContent}>
                  {o.label}
                </ListBoxItem>
              ))}
            </ListBox>
          )}
        </Dialog>
      </PopoverSurface>
    </PopoverTrigger>
  );
}

interface FilterSheetProps {
  filters: FilterBarFilter[];
  value: FilterBarValue;
  count: number;
  resultCount?: number;
  /** Icon only, next to a search field. */
  isIconOnly: boolean;
  onPick: Pick;
  onClear: () => void;
}

/** All filters behind one button, for phones. Every choice applies at once, so the result count is always right. */
function FilterSheet({ filters, value, count, resultCount, isIconOnly, onPick, onClear }: FilterSheetProps) {
  const t = useMessages();
  const badge = count > 0 && (
    <Badge
      size="sm"
      variant="solid"
      color="accent"
      className={cx('min-w-20 enter-pop', isIconOnly && 'pointer-events-none absolute -end-2 -top-4')}
    >
      <span aria-hidden={isIconOnly || undefined}>{count}</span>
    </Badge>
  );
  return (
    <SheetTrigger>
      {isIconOnly ? (
        <span className="relative flex shrink-0">
          <IconButton
            variant="outline"
            icon={<Funnel aria-hidden />}
            aria-label={
              count ? `${t('filterBar.label')}, ${t('common.selectedCount', { count })}` : t('filterBar.label')
            }
          />
          {badge}
        </span>
      ) : (
        <Button variant="outline">
          <Funnel aria-hidden />
          {t('filterBar.label')}
          {badge}
        </Button>
      )}
      <Sheet detents={['fit']}>
        <Sheet.Header>{t('filterBar.label')}</Sheet.Header>
        <Sheet.Body>
          <div className="flex flex-col gap-24">
            {filters.map((filter) => (
              <TagGroup
                key={filter.id}
                label={filter.label}
                selectionMode={filter.selectionMode ?? 'multiple'}
                selectedKeys={value[filter.id] ?? []}
                onSelectionChange={(keys) => onPick(filter, picked(filter, keys))}
              >
                {filter.options.map((o) => (
                  <Tag key={o.id} id={o.id} startContent={o.startContent}>
                    {o.label}
                  </Tag>
                ))}
              </TagGroup>
            ))}
          </div>
        </Sheet.Body>
        <Sheet.Footer>
          <Button slot="close" size="lg" fullWidth>
            {resultCount === undefined ? t('common.done') : t('filterBar.show', { count: resultCount })}
          </Button>
          <Button size="lg" variant="ghost" fullWidth onPress={onClear}>
            {t('filterBar.clear')}
          </Button>
        </Sheet.Footer>
      </Sheet>
    </SheetTrigger>
  );
}

/** Narrows a list or a table: search, filters with their options, and the picked options with a way to clear them. */
export function FilterBar({
  filters,
  value: valueProp,
  defaultValue,
  onChange,
  search,
  children,
  actions,
  resultCount,
  isCompact,
  'aria-label': label,
  className,
}: FilterBarProps) {
  const t = useMessages();
  const isNarrow = useIsNarrow();
  const compact = isCompact ?? isNarrow;
  const [innerValue, setInnerValue] = useState<FilterBarValue>(defaultValue ?? {});
  const value = valueProp ?? innerValue;
  const root = useRef<HTMLDivElement>(null);
  const returnFocus = useRef(false);

  const active = filters.flatMap((filter) =>
    filter.options
      .filter((option) => value[filter.id]?.includes(option.id))
      .map((option) => ({ key: `${filter.id}/${option.id}`, filter, option })),
  );

  const change = (next: FilterBarValue) => {
    if (valueProp === undefined) setInnerValue(next);
    onChange?.(next);
  };
  const pick: Pick = (filter, ids) => {
    const { [filter.id]: _, ...rest } = value;
    change(ids.length ? { ...rest, [filter.id]: ids } : rest);
  };

  // The row of picked options goes away with the last of them; without this the keyboard focus would be lost with it.
  const isEmpty = active.length === 0;
  useEffect(() => {
    if (isEmpty && returnFocus.current) root.current?.querySelector<HTMLElement>('[data-filter-trigger]')?.focus();
    returnFocus.current = false;
  }, [isEmpty]);

  return (
    <div
      ref={root}
      role="group"
      aria-label={label ?? t('filterBar.label')}
      className={cx('flex w-full min-w-0 flex-col gap-12', className)}
    >
      {compact ? (
        <>
          <div className="flex items-center gap-8">
            {search && <div className={cx('min-w-0 flex-1', searchShape)}>{search}</div>}
            <FilterSheet
              filters={filters}
              value={value}
              count={active.length}
              resultCount={resultCount}
              isIconOnly={!!search}
              onPick={pick}
              onClear={() => change({})}
            />
            {actions && <div className="ms-auto flex shrink-0 items-center gap-8">{actions}</div>}
          </div>
          {children}
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-8">
            {search && <div className={cx('max-w-320 min-w-0 flex-[1_1_200px]', searchShape)}>{search}</div>}
            {children && <div className="flex max-w-full flex-wrap items-center gap-8">{children}</div>}
            {filters.map((filter) => (
              <FilterMenu key={filter.id} filter={filter} ids={value[filter.id] ?? []} onPick={pick} />
            ))}
            {actions && <div className="ms-auto flex max-w-full flex-wrap items-center gap-8">{actions}</div>}
          </div>
          {!isEmpty && (
            <div className="flex flex-wrap items-center gap-8 enter-rise">
              <TagGroup
                aria-label={t('filterBar.active')}
                className="w-auto! max-w-full min-w-0"
                items={active}
                onRemove={(keys) => {
                  const left = active.filter((a) => !keys.has(a.key));
                  returnFocus.current = left.length === 0;
                  change(
                    Object.fromEntries(
                      filters
                        .map((f) => [f.id, left.filter((a) => a.filter === f).map((a) => a.option.id)] as const)
                        .filter(([, ids]) => ids.length),
                    ),
                  );
                }}
              >
                {({ key, option }) => (
                  <Tag id={key} startContent={option.startContent}>
                    {option.label}
                  </Tag>
                )}
              </TagGroup>
              <Button
                size="sm"
                variant="ghost"
                onPress={() => {
                  returnFocus.current = true;
                  change({});
                }}
              >
                {t('filterBar.clear')}
              </Button>
            </div>
          )}
        </>
      )}
      {resultCount !== undefined && (
        <span role="status" className="sr-only">
          {t('filterBar.results', { count: resultCount })}
        </span>
      )}
    </div>
  );
}
