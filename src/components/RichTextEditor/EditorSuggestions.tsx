/** Slash commands: the suggestion items, their menu and the editor extension that opens it. */
import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Extension, type ChainedCommands } from '@tiptap/react';
import Suggestion, {
  exitSuggestion,
  SuggestionPluginKey,
  type SuggestionMount,
  type SuggestionProps,
} from '@tiptap/suggestion';
import { CodeBlock, ListBullets, ListNumbers, TextH, TextHOne, TextHTwo, TextIndent } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import type { Translate } from '../../locales/types';

export interface SuggestionItem {
  id: string;
  label: string;
  description: string;
  icon: ReactNode;
  run: (chain: ChainedCommands) => ChainedCommands;
}

export const defaultSuggestionItems: SuggestionItem[] = [
  {
    id: 'h1',
    label: 'Heading 1',
    description: 'Large section heading',
    icon: <TextHOne />,
    run: (c) => c.setHeading({ level: 1 }),
  },
  {
    id: 'h2',
    label: 'Heading 2',
    description: 'Medium section heading',
    icon: <TextHTwo />,
    run: (c) => c.setHeading({ level: 2 }),
  },
  {
    id: 'h3',
    label: 'Heading 3',
    description: 'Small section heading',
    icon: <TextH />,
    run: (c) => c.setHeading({ level: 3 }),
  },
  {
    id: 'bullet',
    label: 'Bullet list',
    description: 'Simple bulleted list',
    icon: <ListBullets />,
    run: (c) => c.toggleBulletList(),
  },
  {
    id: 'ordered',
    label: 'Numbered list',
    description: 'List with numbering',
    icon: <ListNumbers />,
    run: (c) => c.toggleOrderedList(),
  },
  {
    id: 'quote',
    label: 'Quote',
    description: 'Capture a quotation',
    icon: <TextIndent />,
    run: (c) => c.setBlockquote(),
  },
  {
    id: 'code',
    label: 'Code block',
    description: 'Monospaced code snippet',
    icon: <CodeBlock />,
    run: (c) => c.setCodeBlock(),
  },
];

// The texts of `defaultSuggestionItems`, in the same order.
const itemTexts = [
  ['richTextEditor.h1', 'richTextEditor.h1Hint'],
  ['richTextEditor.h2', 'richTextEditor.h2Hint'],
  ['richTextEditor.h3', 'richTextEditor.h3Hint'],
  ['richTextEditor.bullet', 'richTextEditor.bulletHint'],
  ['richTextEditor.ordered', 'richTextEditor.orderedHint'],
  ['richTextEditor.quote', 'richTextEditor.quoteHint'],
  ['richTextEditor.codeBlock', 'richTextEditor.codeBlockHint'],
] as const;
/** The built-in commands with their texts in the app's language. */
export const localizedItems = (t: Translate): SuggestionItem[] =>
  defaultSuggestionItems.map((item, i) => ({
    ...item,
    label: t(itemTexts[i][0]),
    description: t(itemTexts[i][1]),
  }));

export interface SuggestionMenuProps {
  /** Figma "Suggestion State = default": the commands. An empty list is Figma "empty". */
  items?: SuggestionItem[];
  selectedIndex?: number;
  onSelect?: (item: SuggestionItem) => void;
  emptyText?: ReactNode;
  className?: string;
}

/** Figma Rich Text Editor Suggestion Menu: slash command list with descriptions and an empty state. */
export function SuggestionMenu({
  items: itemsProp,
  selectedIndex = 0,
  onSelect,
  emptyText: emptyTextProp,
  className = '',
}: SuggestionMenuProps) {
  const t = useMessages();
  const items = itemsProp ?? localizedItems(t);
  const list = useRef<HTMLDivElement>(null);
  // The focus stays in the text, so the browser doesn't scroll to the chosen command. Only the list moves, never the page.
  useEffect(() => {
    const option = list.current?.children[selectedIndex];
    if (!list.current || !option) return;
    const box = list.current.getBoundingClientRect();
    const { top, bottom } = option.getBoundingClientRect();
    if (top < box.top) list.current.scrollTop -= box.top - top;
    else if (bottom > box.bottom) list.current.scrollTop += bottom - box.bottom;
  }, [selectedIndex]);
  const emptyText = emptyTextProp === undefined ? t('common.noResults') : emptyTextProp;
  return (
    <div
      className={`w-280 max-w-full bg-overlay p-4 shadow-3 [&]:rounded-(--shape-rich-text-editor-suggestion-menu-container) ${className}`}
    >
      {items.length === 0 ? (
        <p role="status" className="px-12 py-8 text-p2 text-secondary">
          {emptyText}
        </p>
      ) : (
        <div
          ref={list}
          role="listbox"
          id="rte-suggestions"
          aria-label={t('command.commands')}
          className="-me-4 flex max-h-280 flex-col overflow-auto scrollbar-inset-4 [--scrollbar-corner:12px]"
        >
          {items.map((item, i) => (
            <div
              key={item.id}
              role="option"
              id={`rte-suggestion-${item.id}`}
              aria-selected={i === selectedIndex}
              // Keep the caret in the editor while choosing.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onSelect?.(item)}
              className="flex cursor-default items-center gap-8 rounded-(--shape-menu-item-container) px-12 py-8 text-primary transition-colors duration-(--duration-fast) ease-standard motion-reduce:transition-none hover:bg-state-hover aria-selected:bg-state-hover aria-selected:forced-highlight"
            >
              <span aria-hidden className="flex shrink-0 text-icon-secondary [&_svg]:size-20">
                {item.icon}
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-p2">{item.label}</span>
                <span className="truncate text-p3 text-secondary">{item.description}</span>
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export interface SlashState {
  items: SuggestionItem[];
  index: number;
  command: (item: SuggestionItem) => void;
  /** Keeps an element next to the "/" while the page scrolls or resizes; returns the clean-up. */
  mount: SuggestionMount;
}

/** The open command menu. It follows the "/", opens upwards when there is no room below and closes on a press outside. */
export function SlashMenu({ state }: { state: SlashState }) {
  const ref = useRef<HTMLDivElement>(null);
  const { mount } = state;
  useLayoutEffect(() => (ref.current ? mount(ref.current) : undefined), [mount]);
  return createPortal(
    // An open dialog makes the rest of the page inert and closes on a press outside. React Aria leaves elements with this
    // attribute alone, so the menu also works for an editor in a Modal, Sheet or Drawer.
    <div ref={ref} data-react-aria-top-layer className="fixed top-0 left-0 z-popup">
      <SuggestionMenu items={state.items} selectedIndex={state.index} onSelect={state.command} />
    </div>,
    document.body,
  );
}

// Typing "/" opens the menu; the Suggestion plugin owns the query, this extension only mirrors its state into React.
export const Slash = Extension.create<{ items: () => SuggestionItem[]; onChange: (s: SlashState | null) => void }>({
  name: 'slashCommand',
  addOptions: () => ({ items: () => defaultSuggestionItems, onChange: () => {} }),
  // The focus went to another element, for example to a dialog opened with a shortcut: the menu must not stay over it.
  // Without `relatedTarget` the whole window lost the focus, and the menu waits for the person to come back.
  onBlur({ editor, event }) {
    if (event.relatedTarget && SuggestionPluginKey.getState(editor.state)?.active) exitSuggestion(editor.view);
  },
  addProseMirrorPlugins() {
    const { items, onChange } = this.options;
    let cur: SlashState | null = null;
    const set = (s: SlashState | null) => {
      cur = s;
      onChange(s);
    };
    const show = ({ items, command, mount }: SuggestionProps<SuggestionItem, SuggestionItem>) =>
      set({ items, index: 0, command, mount });
    return [
      Suggestion<SuggestionItem, SuggestionItem>({
        editor: this.editor,
        char: '/',
        offset: { mainAxis: 8 },
        floatingUi: { strategy: 'fixed' },
        items: ({ query }) => items().filter((i) => i.label.toLowerCase().includes(query.toLowerCase())),
        command: ({ editor, range, props }) => props.run(editor.chain().focus().deleteRange(range)).run(),
        render: () => ({
          onStart: show,
          onUpdate: show,
          onKeyDown: ({ event }) => {
            // The plugin closes the menu itself. The key must not travel on, or the dialog around the editor closes too.
            if (event.key === 'Escape') event.stopPropagation();
            if (!cur) return false;
            const n = cur.items.length;
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              set({ ...cur, index: (cur.index + (event.key === 'ArrowDown' ? 1 : n - 1)) % Math.max(n, 1) });
              return true;
            }
            if (event.key === 'Enter' && n) {
              cur.command(cur.items[cur.index]);
              return true;
            }
            return false;
          },
          onExit: () => set(null),
        }),
      }),
    ];
  },
});

// ---------------------------------------------------------------- Editor
