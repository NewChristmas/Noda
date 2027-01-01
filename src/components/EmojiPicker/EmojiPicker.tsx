import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Button,
  Dialog,
  DialogTrigger,
  ListBox,
  ListBoxItem,
  Radio,
  RadioGroup,
  Tab,
  TabList,
  Tabs,
  composeRenderProps,
  type ButtonProps,
  type Key,
} from 'react-aria-components';
import { Smiley } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { PopoverSurface } from '../Popover/Popover';
import { SearchField } from '../SearchField/SearchField';
import { defaultCategories, defaultEmojis, type EmojiCategory, type EmojiData } from './emojis';
import { cx } from '../../utils/cx';
import type { MessageKey } from '../../locales/types';

export { defaultCategories, defaultEmojis, type EmojiCategory, type EmojiData };

export type EmojiPickerSize = 'sm' | 'md' | 'lg';
export type SkinTone = 'default' | 'light' | 'medium-light' | 'medium' | 'medium-dark' | 'dark';

export const skinTones: SkinTone[] = ['default', 'light', 'medium-light', 'medium', 'medium-dark', 'dark'];
const modifiers: Record<SkinTone, string> = {
  default: '',
  light: '🏻',
  'medium-light': '🏼',
  medium: '🏽',
  'medium-dark': '🏾',
  dark: '🏿',
};
const toneLabels = {
  default: 'emojiPicker.toneDefault',
  light: 'emojiPicker.toneLight',
  'medium-light': 'emojiPicker.toneMediumLight',
  medium: 'emojiPicker.toneMedium',
  'medium-dark': 'emojiPicker.toneMediumDark',
  dark: 'emojiPicker.toneDark',
} as const satisfies Record<SkinTone, MessageKey>;
// The names of `defaultCategories`, in the same order.
const categoryLabels = [
  'emojiPicker.smileys',
  'emojiPicker.people',
  'emojiPicker.animals',
  'emojiPicker.food',
  'emojiPicker.activities',
  'emojiPicker.travel',
  'emojiPicker.objects',
  'emojiPicker.symbols',
  'emojiPicker.flags',
] as const;
const strip = (s: string) => s.replace(/[\u{1F3FB}-\u{1F3FF}️]/gu, '');
/** Appends the skin tone modifier to an emoji that supports it. */
export const applySkinTone = (emoji: string, tone: SkinTone) =>
  tone === 'default' ? emoji : strip(emoji) + modifiers[tone];

const dim: Record<
  EmojiPickerSize,
  { trigger: string; icon: string; panel: string; cols: string; cell: string; emoji: string }
> = {
  sm: {
    trigger: 'size-32',
    icon: '[&_svg]:size-16',
    panel: 'w-240 h-280',
    cols: 'grid-cols-[repeat(auto-fill,32px)]',
    cell: 'size-32',
    emoji: 'text-[20px]',
  },
  md: {
    trigger: 'size-36',
    icon: '[&_svg]:size-20',
    panel: 'w-280 h-350',
    cols: 'grid-cols-[repeat(auto-fill,36px)]',
    cell: 'size-36',
    emoji: 'text-[24px]',
  },
  lg: {
    trigger: 'size-40',
    icon: '[&_svg]:size-20',
    panel: 'w-320 h-420',
    cols: 'grid-cols-[repeat(auto-fill,40px)]',
    cell: 'size-40',
    emoji: 'text-[28px]',
  },
};

const SizeContext = createContext<EmojiPickerSize>('md');

/* ------------------------------------------------------------------ Trigger */

export interface EmojiPickerValueProps {
  /** The chosen emoji; without it the smiley icon is shown. */
  children?: string | null;
}

/** Figma "Trigger Value": the chosen emoji, or a smiley icon while empty. */
function Value({ children }: EmojiPickerValueProps) {
  const size = useContext(SizeContext);
  return children ? (
    <span aria-hidden className={`leading-none ${dim[size].emoji}`}>
      {children}
    </span>
  ) : (
    <Smiley aria-hidden className="text-icon-secondary" />
  );
}

export interface EmojiPickerTriggerProps extends Omit<ButtonProps, 'children' | 'className' | 'value'> {
  size?: EmojiPickerSize;
  /** Chosen emoji shown on the trigger. */
  value?: string | null;
  className?: string;
}

/** Figma Emoji Picker Trigger. Use inside `DialogTrigger`; `EmojiPicker` already does. */
function Trigger({ size = 'md', value, className, 'aria-label': labelProp, ...props }: EmojiPickerTriggerProps) {
  const t = useMessages();
  const label = labelProp ?? t('emojiPicker.choose');
  return (
    <SizeContext.Provider value={size}>
      <Button
        {...props}
        aria-label={value ? t('emojiPicker.current', { label, emoji: value }) : label}
        className={composeRenderProps(className, (cn) =>
          cx(
            'inline-flex shrink-0 cursor-default items-center justify-center rounded-(--shape-icon-button-container) bg-fill-secondary outline-none',
            'transition-colors duration-(--duration-fast) ease-standard motion-reduce:transition-none',
            'data-hovered:state-hover data-pressed:state-pressed data-focus-visible:focus-ring data-disabled:opacity-50',
            dim[size].trigger,
            dim[size].icon,
            cn,
          ),
        )}
      >
        <Value>{value}</Value>
      </Button>
    </SizeContext.Provider>
  );
}

/* --------------------------------------------------------------------- Item */

const itemClass =
  'flex cursor-default items-center justify-center rounded-(--shape-emoji-picker-item-container) leading-none outline-none ' +
  'transition-colors duration-(--duration-fast) motion-reduce:transition-none data-hovered:bg-secondary data-selected:bg-tertiary data-selected:forced-mark data-focus-visible:focus-ring';

/* ---------------------------------------------------------------- SkinTone */

export interface EmojiPickerSkinToneOptionProps {
  tone: SkinTone;
  size?: EmojiPickerSize;
}

/** Figma Emoji Picker Skin Tone: one swatch; use inside `SkinTonePicker`. */
function SkinToneOption({ tone }: EmojiPickerSkinToneOptionProps) {
  const t = useMessages();
  return (
    <Radio
      value={tone}
      aria-label={t(toneLabels[tone])}
      className={`flex size-28 cursor-default items-center justify-center rounded-(--shape-emoji-picker-skin-tone-container) text-[16px] leading-none outline-none data-hovered:bg-secondary data-selected:bg-tertiary data-selected:forced-mark data-focus-visible:focus-ring`}
    >
      <span aria-hidden>{applySkinTone('✋', tone)}</span>
    </Radio>
  );
}

export interface SkinTonePickerProps {
  value: SkinTone;
  onChange: (tone: SkinTone) => void;
  size?: EmojiPickerSize;
}

/** Radio group of the six skin tones. */
function SkinTonePicker({ value, onChange, size }: SkinTonePickerProps) {
  const t = useMessages();
  return (
    <RadioGroup
      aria-label={t('emojiPicker.tone')}
      orientation="horizontal"
      value={value}
      onChange={(v) => onChange(v as SkinTone)}
      className="flex gap-4 px-8 pb-4"
    >
      {skinTones.map((t) => (
        <SkinToneOption key={t} tone={t} size={size} />
      ))}
    </RadioGroup>
  );
}

/* -------------------------------------------------------------------- Panel */

export interface EmojiPickerPanelProps {
  size?: EmojiPickerSize;
  /** The chosen emoji (with skin tone applied). */
  value?: string | null;
  /** Called with the emoji (skin tone applied) and its data. */
  onChange?: (emoji: string, data: EmojiData) => void;
  /** Your own emoji data. The built-in set is small; for the full Unicode set pass a dataset (e.g. from `emojibase`). */
  emojis?: EmojiData[];
  /** Categories and their tab icons, in tab order. Defaults to the nine Unicode groups. */
  categories?: EmojiCategory[];
  /** Emoji shown first in a "Recently used" category. */
  recent?: string[];
  /** Figma "Panel State" empty: content for no search results. Receives the query. */
  renderEmptyState?: (query: string) => ReactNode;
  skinTone?: SkinTone;
  defaultSkinTone?: SkinTone;
  onSkinToneChange?: (tone: SkinTone) => void;
  /** Initial search text. */
  defaultQuery?: string;
  /** Focus the search field on mount (the popover does this). */
  autoFocus?: boolean;
  className?: string;
}

type Cell = { key: string; data: EmojiData; display: string; first?: string };

/** Panel content without chrome: search, skin tone, grid, category tabs. */
function PanelBody({
  size = 'md',
  value,
  onChange,
  emojis = defaultEmojis,
  categories = defaultCategories,
  recent = [],
  renderEmptyState,
  skinTone,
  defaultSkinTone = 'default',
  onSkinToneChange,
  defaultQuery = '',
  autoFocus,
  className,
}: EmojiPickerPanelProps) {
  const t = useMessages();
  const [query, setQuery] = useState(defaultQuery);
  const [tone, setTone] = useState(defaultSkinTone);
  const [showTones, setShowTones] = useState(false);
  const [tab, setTab] = useState<Key>(categories[0]?.id ?? '');
  const grid = useRef<HTMLDivElement>(null);
  const currentTone = skinTone ?? tone;
  const d = dim[size];

  const tabs = useMemo(() => {
    const named =
      categories === defaultCategories ? categories.map((c, i) => ({ ...c, label: t(categoryLabels[i]) })) : categories;
    return recent.length ? [{ id: 'recent', label: t('emojiPicker.recent'), icon: '🕘' }, ...named] : named;
  }, [recent.length, categories, t]);

  const cells = useMemo(() => {
    const q = query.trim().toLowerCase();
    const show = (e: EmojiData) => !q || [e.name, ...(e.keywords ?? [])].some((s) => s.toLowerCase().includes(q));
    const out: Cell[] = [];
    const seen = new Set<string>();
    const add = (cat: string, e: EmojiData, display: string) => {
      const c: Cell = { key: `${cat}:${display}`, data: e, display };
      if (!seen.has(cat)) {
        seen.add(cat);
        c.first = cat;
      }
      out.push(c);
    };
    for (const r of recent) {
      const e = emojis.find((x) => strip(x.emoji) === strip(r));
      if (e && show(e)) add('recent', e, r);
    }
    for (const e of emojis) if (show(e)) add(e.category, e, e.tones ? applySkinTone(e.emoji, currentTone) : e.emoji);
    return out;
  }, [emojis, recent, query, currentTone]);

  const choose = (key: Key) => {
    const c = cells.find((x) => x.key === key);
    if (c) onChange?.(c.display, c.data);
  };
  const goTo = (id: Key) => {
    setTab(id);
    const el = grid.current?.querySelector<HTMLElement>(`[data-first="${id}"]`);
    if (el && grid.current) grid.current.scrollTop = el.offsetTop - grid.current.offsetTop - 4;
  };

  return (
    <div className={`flex max-w-full flex-col ${d.panel} ${className ?? ''}`}>
      <div className="flex shrink-0 items-center gap-4 px-8 pt-8 pb-4">
        <SearchField
          size="sm"
          placeholder={t('emojiPicker.placeholder')}
          aria-label={t('emojiPicker.search')}
          value={query}
          onChange={setQuery}
          autoFocus={autoFocus}
          className="min-w-0 flex-1 [&_[role=group]]:rounded-(--shape-emoji-picker-panel-search)"
        />
        <Button
          aria-label={t('emojiPicker.tone')}
          aria-expanded={showTones}
          onPress={() => setShowTones((s) => !s)}
          className={`flex size-28 shrink-0 cursor-default items-center justify-center rounded-(--shape-emoji-picker-skin-tone-container) text-[16px] leading-none outline-none data-hovered:bg-secondary data-focus-visible:focus-ring ${showTones ? 'bg-tertiary' : ''}`}
        >
          <span aria-hidden>{applySkinTone('✋', currentTone)}</span>
        </Button>
      </div>
      {showTones && (
        <SkinTonePicker
          size={size}
          value={currentTone}
          onChange={(t) => {
            setTone(t);
            onSkinToneChange?.(t);
          }}
        />
      )}
      {cells.length ? (
        <ListBox
          ref={grid}
          aria-label={t('emojiPicker.list')}
          layout="grid"
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={cells.filter((c) => c.display === value).map((c) => c.key)}
          onAction={choose}
          className={`relative grid min-h-0 flex-1 content-start gap-2 overflow-auto px-4 scrollbar-inset-4 outline-none ${d.cols} justify-center`}
        >
          {cells.map((c) => (
            <ListBoxItem
              key={c.key}
              id={c.key}
              textValue={c.data.name}
              aria-label={c.data.name}
              data-first={c.first}
              className={`${itemClass} ${d.cell} ${d.emoji}`}
            >
              <span aria-hidden>{c.display}</span>
            </ListBoxItem>
          ))}
        </ListBox>
      ) : (
        <div
          role="status"
          className="flex min-h-0 flex-1 items-center justify-center px-16 text-center text-p2 wrap-anywhere text-secondary"
        >
          {renderEmptyState
            ? renderEmptyState(query)
            : query
              ? t('emojiPicker.empty', { query })
              : t('common.noResults')}
        </div>
      )}
      {!query && tabs.length > 0 && (
        <Tabs selectedKey={tab} onSelectionChange={goTo} className="shrink-0 border-t border-secondary bg-secondary">
          <TabList
            aria-label={t('emojiPicker.categories')}
            className="flex justify-between overflow-x-auto px-8 py-4 [scrollbar-width:none]"
          >
            {tabs.map((c) => (
              <Tab
                key={c.id}
                id={c.id}
                aria-label={c.label}
                className="flex size-24 shrink-0 cursor-default items-center justify-center rounded-(--shape-emoji-picker-panel-category) text-[14px] leading-none outline-none data-hovered:bg-tertiary data-selected:bg-tertiary data-selected:forced-mark data-focus-visible:focus-ring"
              >
                <span aria-hidden>{c.icon}</span>
              </Tab>
            ))}
          </TabList>
        </Tabs>
      )}
    </div>
  );
}

/** Figma Emoji Picker Panel on its own: the inline picker (own surface and shadow). */
function Panel(props: EmojiPickerPanelProps) {
  return (
    <div
      data-surface="overlay"
      className="inline-block w-fit max-w-full overflow-hidden rounded-(--shape-emoji-picker-panel-container) bg-overlay shadow-3"
    >
      <PanelBody {...props} />
    </div>
  );
}

/* ------------------------------------------------------------ Popover/Root */

export interface EmojiPickerProps extends Omit<EmojiPickerPanelProps, 'autoFocus' | 'className' | 'onChange'> {
  /** Called with the chosen emoji (skin tone applied) and its data. */
  onChange?: (emoji: string, data: EmojiData) => void;
  defaultValue?: string | null;
  /** Figma "Open". */
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  isDisabled?: boolean;
  'aria-label'?: string;
}

/** Figma "Emoji Picker": trigger plus popover panel. Choosing an emoji closes the popover. */
function EmojiPickerRoot({
  size = 'md',
  value,
  defaultValue = null,
  onChange,
  isOpen,
  defaultOpen,
  onOpenChange,
  isDisabled,
  'aria-label': label,
  recent,
  ...panel
}: EmojiPickerProps) {
  const [inner, setInner] = useState(defaultValue);
  const [open, setOpen] = useState(defaultOpen ?? false);
  const [used, setUsed] = useState<string[]>([]);
  const current = value === undefined ? inner : value;
  const isOpenNow = isOpen ?? open;
  const setOpenBoth = (o: boolean) => {
    setOpen(o);
    onOpenChange?.(o);
  };
  const recents = [...used, ...(recent ?? [])].filter((x, i, a) => a.indexOf(x) === i).slice(0, 16);
  return (
    <DialogTrigger isOpen={isOpenNow} onOpenChange={setOpenBoth}>
      <Trigger size={size} value={current} isDisabled={isDisabled} aria-label={label} />
      <Popover>
        <PanelBody
          {...panel}
          size={size}
          autoFocus
          recent={recents}
          value={current}
          onChange={(emoji, data) => {
            setInner(emoji);
            setUsed((u) => [emoji, ...u.filter((x) => x !== emoji)]);
            onChange?.(emoji, data);
            setOpenBoth(false);
          }}
        />
      </Popover>
    </DialogTrigger>
  );
}

/** Figma Emoji Picker Popover: the surface; put a panel inside. Inside `DialogTrigger` after the trigger. */
function Popover({ children }: { children: ReactNode }) {
  const t = useMessages();
  return (
    <PopoverSurface placement="bottom start" showArrow={false} className="bg-overlay!">
      <Dialog aria-label={t('emojiPicker.label')} className="outline-none">
        {children}
      </Dialog>
    </PopoverSurface>
  );
}

export const EmojiPicker = Object.assign(EmojiPickerRoot, {
  Trigger,
  Value,
  Popover,
  Panel,
  SkinToneOption,
  SkinTonePicker,
});
