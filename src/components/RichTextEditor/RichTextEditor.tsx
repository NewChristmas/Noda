import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Dialog, DialogTrigger, TextField as AriaTextField } from 'react-aria-components';
import {
  EditorContent,
  EditorContext,
  Extension,
  useEditor,
  useEditorState,
  type Editor,
  type ChainedCommands,
} from '@tiptap/react';
import { BubbleMenu as TiptapBubbleMenu, FloatingMenu as TiptapFloatingMenu } from '@tiptap/react/menus';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Suggestion from '@tiptap/suggestion';
import {
  ArrowClockwise,
  ArrowCounterClockwise,
  Code,
  CodeBlock,
  Eraser,
  Link as LinkIcon,
  ListBullets,
  ListNumbers,
  TextB,
  TextH,
  TextHOne,
  TextHThree,
  TextHTwo,
  TextIndent,
  TextItalic,
  TextStrikethrough,
  TextUnderline,
  TrashSimple,
} from 'lucevias';
import { Button } from '../Button/Button';
import { HelperText } from '../HelperText/HelperText';
import { IconButton } from '../IconButton/IconButton';
import { Input } from '../Input/Input';
import { Label } from '../Label/Label';
import { PopoverSurface } from '../Popover/Popover';
import { Separator } from '../Separator/Separator';
import { ToggleButton } from '../ToggleButton/ToggleButton';
import { ScrollShadow } from '../ScrollShadow/ScrollShadow';
import { Toolbar } from '../Toolbar/Toolbar';
import { Tooltip } from '../Tooltip/Tooltip';
import { cx } from '../../utils/cx';

export type RichTextEditorVariant = 'primary' | 'secondary';

const mod = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl+';

// ---------------------------------------------------------------- state shared by the parts

const useActive = (editor: Editor) =>
  useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive('bold'),
      italic: e.isActive('italic'),
      underline: e.isActive('underline'),
      strike: e.isActive('strike'),
      code: e.isActive('code'),
      h1: e.isActive('heading', { level: 1 }),
      h2: e.isActive('heading', { level: 2 }),
      h3: e.isActive('heading', { level: 3 }),
      codeBlock: e.isActive('codeBlock'),
      quote: e.isActive('blockquote'),
      bullet: e.isActive('bulletList'),
      ordered: e.isActive('orderedList'),
      link: e.isActive('link'),
      linkHref: (e.getAttributes('link').href as string | undefined) ?? '',
      selectionEmpty: e.state.selection.empty,
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
      editable: e.isEditable,
    }),
  });

type Active = ReturnType<typeof useActive>;

interface Command {
  id: string;
  label: string;
  shortcut?: string;
  icon: ReactNode;
  active: (a: Active) => boolean;
  run: (chain: ChainedCommands) => ChainedCommands;
}

const marks: Command[] = [
  {
    id: 'bold',
    label: 'Bold',
    shortcut: `${mod}B`,
    icon: <TextB />,
    active: (a) => a.bold,
    run: (c) => c.toggleBold(),
  },
  {
    id: 'italic',
    label: 'Italic',
    shortcut: `${mod}I`,
    icon: <TextItalic />,
    active: (a) => a.italic,
    run: (c) => c.toggleItalic(),
  },
  {
    id: 'underline',
    label: 'Underline',
    shortcut: `${mod}U`,
    icon: <TextUnderline />,
    active: (a) => a.underline,
    run: (c) => c.toggleUnderline(),
  },
  {
    id: 'strike',
    label: 'Strikethrough',
    shortcut: `${mod}⇧S`,
    icon: <TextStrikethrough />,
    active: (a) => a.strike,
    run: (c) => c.toggleStrike(),
  },
  {
    id: 'code',
    label: 'Inline code',
    shortcut: `${mod}E`,
    icon: <Code />,
    active: (a) => a.code,
    run: (c) => c.toggleCode(),
  },
];
const headings: Command[] = [
  {
    id: 'h1',
    label: 'Heading 1',
    shortcut: `${mod}⌥1`,
    icon: <TextHOne />,
    active: (a) => a.h1,
    run: (c) => c.toggleHeading({ level: 1 }),
  },
  {
    id: 'h2',
    label: 'Heading 2',
    shortcut: `${mod}⌥2`,
    icon: <TextHTwo />,
    active: (a) => a.h2,
    run: (c) => c.toggleHeading({ level: 2 }),
  },
  {
    id: 'h3',
    label: 'Heading 3',
    shortcut: `${mod}⌥3`,
    icon: <TextHThree />,
    active: (a) => a.h3,
    run: (c) => c.toggleHeading({ level: 3 }),
  },
];
const blocks: Command[] = [
  {
    id: 'quote',
    label: 'Quote',
    shortcut: `${mod}⇧B`,
    icon: <TextIndent />,
    active: (a) => a.quote,
    run: (c) => c.toggleBlockquote(),
  },
  {
    id: 'codeBlock',
    label: 'Code block',
    shortcut: `${mod}⌥C`,
    icon: <CodeBlock />,
    active: (a) => a.codeBlock,
    run: (c) => c.toggleCodeBlock(),
  },
];
const lists: Command[] = [
  {
    id: 'bullet',
    label: 'Bullet list',
    shortcut: `${mod}⇧8`,
    icon: <ListBullets />,
    active: (a) => a.bullet,
    run: (c) => c.toggleBulletList(),
  },
  {
    id: 'ordered',
    label: 'Numbered list',
    shortcut: `${mod}⇧7`,
    icon: <ListNumbers />,
    active: (a) => a.ordered,
    run: (c) => c.toggleOrderedList(),
  },
];

function Tool({ editor, cmd, active, disabled }: { editor: Editor; cmd: Command; active: Active; disabled?: boolean }) {
  return (
    <Tooltip content={cmd.label} shortcut={cmd.shortcut}>
      <ToggleButton
        variant="ghost"
        size="sm"
        isIconOnly
        aria-label={cmd.label}
        isDisabled={disabled}
        isSelected={cmd.active(active)}
        onChange={() => cmd.run(editor.chain().focus()).run()}
        // Keep the text selection: pressing a button must not blur the editor first.
        onMouseDown={(e) => e.preventDefault()}
      >
        {cmd.icon}
      </ToggleButton>
    </Tooltip>
  );
}

const Divider = () => (
  <Separator orientation="vertical" variant="secondary" isDecorative className="h-20! self-center" />
);

// ---------------------------------------------------------------- Link popover

export interface LinkPopoverProps {
  /** Starting URL. */
  defaultUrl?: string;
  /** Figma "Remove link" is shown only for an existing link. */
  isRemovable?: boolean;
  onApply: (url: string) => void;
  onRemove: () => void;
  /** Called after Apply or Remove. */
  onClose?: () => void;
  className?: string;
}

/** Figma Rich Text Editor Link Popover: URL field with Apply and Remove link. The content only: place it in a popover. */
function LinkPopover({
  defaultUrl = '',
  isRemovable = true,
  onApply,
  onRemove,
  onClose,
  className = '',
}: LinkPopoverProps) {
  const [url, setUrl] = useState(defaultUrl);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (url.trim()) onApply(url.trim());
        onClose?.();
      }}
      className={`flex w-320 max-w-full flex-col gap-8 p-16 ${className}`}
    >
      <AriaTextField aria-label="Link URL" value={url} onChange={setUrl} autoFocus>
        <Input size="sm" type="url" placeholder="https://" />
      </AriaTextField>
      <div className="flex justify-end gap-8">
        {isRemovable && (
          <Button
            variant="ghost"
            size="sm"
            onPress={() => {
              onRemove();
              onClose?.();
            }}
          >
            Remove link
          </Button>
        )}
        <Button type="submit" size="sm" isDisabled={!url.trim()}>
          Apply
        </Button>
      </div>
    </form>
  );
}

const setLink = (editor: Editor, href: string) =>
  editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
const unsetLink = (editor: Editor) => editor.chain().focus().extendMarkRange('link').unsetLink().run();

const linkProps = (editor: Editor, active: Active) => ({
  defaultUrl: active.linkHref,
  isRemovable: active.link,
  onApply: (href: string) => setLink(editor, href),
  onRemove: () => unsetLink(editor),
});

// ---------------------------------------------------------------- Toolbar

const menuSurface =
  'border border-secondary bg-overlay shadow-3 [&]:rounded-(--shape-rich-text-editor-bubble-menu-container)';

export interface ToolbarProps {
  editor?: Editor | null;
  /** Figma "History" toolbar group: undo and redo. */
  showHistory?: boolean;
  /** Figma "Clear" toolbar group: clear formatting and clear content. */
  showClear?: boolean;
  isDisabled?: boolean;
  className?: string;
}

const EditorCtx = createContext<Editor | null>(null);
const useEd = (editor?: Editor | null) => {
  const ctx = useContext(EditorCtx);
  return editor ?? ctx;
};

function ToolbarInner({
  editor,
  showHistory,
  showClear,
  isDisabled,
  className,
}: Required<Pick<ToolbarProps, 'showHistory' | 'showClear'>> &
  Pick<ToolbarProps, 'isDisabled' | 'className'> & { editor: Editor }) {
  const a = useActive(editor);
  const off = isDisabled || !a.editable;
  const group = (cmds: Command[]) =>
    cmds.map((c) => <Tool key={c.id} editor={editor} cmd={c} active={a} disabled={off} />);
  return (
    // Figma comment: one row that scrolls sideways and fades at the cut edge, instead of wrapping.
    <ScrollShadow orientation="horizontal" tabIndex={-1} className={`[scrollbar-width:none] ${className ?? ''}`}>
      <Toolbar aria-label="Formatting" variant="plain" className="w-max flex-nowrap">
        {showHistory && (
          <>
            <Tooltip content="Undo" shortcut={`${mod}Z`}>
              <IconButton
                variant="ghost"
                size="sm"
                aria-label="Undo"
                icon={<ArrowCounterClockwise aria-hidden />}
                isDisabled={off || !a.canUndo}
                onPress={() => editor.chain().focus().undo().run()}
              />
            </Tooltip>
            <Tooltip content="Redo" shortcut={`${mod}⇧Z`}>
              <IconButton
                variant="ghost"
                size="sm"
                aria-label="Redo"
                icon={<ArrowClockwise aria-hidden />}
                isDisabled={off || !a.canRedo}
                onPress={() => editor.chain().focus().redo().run()}
              />
            </Tooltip>
            <Divider />
          </>
        )}
        {group(marks)}
        <Divider />
        {group(headings)}
        {group(blocks)}
        <Divider />
        {group(lists)}
        <DialogTrigger>
          <Tooltip content="Link" shortcut={`${mod}K`}>
            <ToggleButton variant="ghost" size="sm" isIconOnly aria-label="Link" isDisabled={off} isSelected={a.link}>
              <LinkIcon aria-hidden />
            </ToggleButton>
          </Tooltip>
          <PopoverSurface
            showArrow={false}
            placement="bottom start"
            className="rounded-(--shape-rich-text-editor-link-popover-container)!"
          >
            <Dialog aria-label="Link" className="outline-none">
              {({ close }) => <LinkPopover {...linkProps(editor, a)} onClose={close} />}
            </Dialog>
          </PopoverSurface>
        </DialogTrigger>
        {showClear && (
          <>
            <Divider />
            <Tooltip content="Clear formatting">
              <IconButton
                variant="ghost"
                size="sm"
                aria-label="Clear formatting"
                icon={<Eraser aria-hidden />}
                isDisabled={off}
                onPress={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
              />
            </Tooltip>
            <Tooltip content="Clear content">
              <IconButton
                variant="ghost"
                size="sm"
                aria-label="Clear content"
                icon={<TrashSimple aria-hidden />}
                isDisabled={off}
                onPress={() => editor.chain().focus().clearContent().run()}
              />
            </Tooltip>
          </>
        )}
      </Toolbar>
    </ScrollShadow>
  );
}

/** Figma Rich Text Editor Toolbar: history, marks, blocks, lists, link and clear groups with separators. */
function RteToolbar({ editor: prop, showHistory = true, showClear = true, ...rest }: ToolbarProps) {
  const editor = useEd(prop);
  return editor ? <ToolbarInner editor={editor} showHistory={showHistory} showClear={showClear} {...rest} /> : null;
}

// ---------------------------------------------------------------- Bubble and floating menus

export interface MenuProps {
  editor?: Editor | null;
  /** Render the menu in place instead of following the selection (docs and tests). */
  isStatic?: boolean;
}

function BubbleBody({ editor }: { editor: Editor }) {
  const a = useActive(editor);
  const [linking, setLinking] = useState(false);
  useEffect(() => {
    if (a.selectionEmpty) setLinking(false);
  }, [a.selectionEmpty]);
  if (linking) return <LinkPopover {...linkProps(editor, a)} onClose={() => setLinking(false)} />;
  return (
    <Toolbar
      aria-label="Selection formatting"
      className="p-4! [--radius-outer:var(--shape-rich-text-editor-bubble-menu-container)]!"
    >
      {marks.slice(0, 4).map((c) => (
        <Tool key={c.id} editor={editor} cmd={c} active={a} />
      ))}
      <Divider />
      <Tooltip content="Link" shortcut={`${mod}K`}>
        <ToggleButton
          variant="ghost"
          size="sm"
          isIconOnly
          aria-label="Link"
          isSelected={a.link}
          onChange={() => setLinking(true)}
          onMouseDown={(e) => e.preventDefault()}
        >
          <LinkIcon aria-hidden />
        </ToggleButton>
      </Tooltip>
    </Toolbar>
  );
}

/** Figma Rich Text Editor Bubble Menu: floating toolbar over a text selection (marks and link). */
function BubbleMenu({ editor: prop, isStatic }: MenuProps) {
  const editor = useEd(prop);
  if (!editor) return null;
  const body = (
    <div className={`z-10 w-max ${menuSurface}`}>
      <BubbleBody editor={editor} />
    </div>
  );
  return isStatic ? (
    body
  ) : (
    <TiptapBubbleMenu editor={editor} options={{ placement: 'top', offset: 8 }}>
      {body}
    </TiptapBubbleMenu>
  );
}

function FloatingBody({ editor }: { editor: Editor }) {
  const a = useActive(editor);
  return (
    <Toolbar aria-label="Insert" className="p-4! [--radius-outer:var(--shape-rich-text-editor-bubble-menu-container)]!">
      {[...headings.slice(0, 2), ...lists, ...blocks].map((c) => (
        <Tool key={c.id} editor={editor} cmd={c} active={a} />
      ))}
    </Toolbar>
  );
}

/** Figma Rich Text Editor Floating Menu: insert toolbar on an empty line. */
function FloatingMenu({ editor: prop, isStatic }: MenuProps) {
  const editor = useEd(prop);
  if (!editor) return null;
  const body = (
    <div className={`z-10 w-max ${menuSurface} [&]:rounded-(--shape-rich-text-editor-floating-menu-container)`}>
      <FloatingBody editor={editor} />
    </div>
  );
  return isStatic ? (
    body
  ) : (
    <TiptapFloatingMenu editor={editor} options={{ placement: 'left-start', offset: 8 }}>
      {body}
    </TiptapFloatingMenu>
  );
}

// ---------------------------------------------------------------- Suggestion (slash) menu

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

export interface SuggestionMenuProps {
  /** Figma "Suggestion State = default": the commands. An empty list is Figma "empty". */
  items?: SuggestionItem[];
  selectedIndex?: number;
  onSelect?: (item: SuggestionItem) => void;
  emptyText?: ReactNode;
  className?: string;
}

/** Figma Rich Text Editor Suggestion Menu: slash command list with descriptions and an empty state. */
function SuggestionMenu({
  items = defaultSuggestionItems,
  selectedIndex = 0,
  onSelect,
  emptyText = 'No results',
  className = '',
}: SuggestionMenuProps) {
  return (
    <div
      className={`w-280 max-w-full border border-secondary bg-overlay p-4 shadow-3 [&]:rounded-(--shape-rich-text-editor-suggestion-menu-container) ${className}`}
    >
      {items.length === 0 ? (
        <p role="status" className="px-12 py-8 text-p2 text-secondary">
          {emptyText}
        </p>
      ) : (
        <div
          role="listbox"
          id="rte-suggestions"
          aria-label="Commands"
          className="flex max-h-280 flex-col overflow-auto"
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
              className="flex cursor-default items-center gap-8 rounded-(--shape-menu-item-container) px-12 py-8 text-primary transition-colors duration-(--duration-fast) ease-standard motion-reduce:transition-none hover:bg-state-hover aria-selected:bg-state-hover"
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

interface SlashState {
  items: SuggestionItem[];
  index: number;
  rect: DOMRect | null;
  command: (item: SuggestionItem) => void;
}

// Typing "/" opens the menu; the Suggestion plugin owns the query, this extension only mirrors its state into React.
const Slash = Extension.create<{ items: SuggestionItem[]; onChange: (s: SlashState | null) => void }>({
  name: 'slashCommand',
  addOptions: () => ({ items: defaultSuggestionItems, onChange: () => {} }),
  addProseMirrorPlugins() {
    const { items, onChange } = this.options;
    let cur: SlashState | null = null;
    const set = (s: SlashState | null) => {
      cur = s;
      onChange(s);
    };
    return [
      Suggestion<SuggestionItem, SuggestionItem>({
        editor: this.editor,
        char: '/',
        items: ({ query }) => items.filter((i) => i.label.toLowerCase().includes(query.toLowerCase())),
        command: ({ editor, range, props }) => props.run(editor.chain().focus().deleteRange(range)).run(),
        render: () => ({
          onStart: (p) => set({ items: p.items, index: 0, rect: p.clientRect?.() ?? null, command: p.command }),
          onUpdate: (p) => set({ items: p.items, index: 0, rect: p.clientRect?.() ?? null, command: p.command }),
          onKeyDown: ({ event }) => {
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

export interface RichTextEditorProps {
  /** Figma "Variant": `primary` on page backgrounds, `secondary` on surfaces (Modal, Sheet, Drawer). */
  variant?: RichTextEditorVariant;
  /** HTML (controlled). */
  value?: string;
  /** HTML (uncontrolled). */
  defaultValue?: string;
  /** Called with the HTML on every edit; an empty document gives `''`. */
  onChange?: (html: string) => void;
  /** Figma "State = disabled". */
  isDisabled?: boolean;
  /** Figma "State = read-only": text stays selectable and copyable. */
  isReadOnly?: boolean;
  isInvalid?: boolean;
  isRequired?: boolean;
  /** Figma "State = over-limit": the character count turns red past this number; typing is not blocked. */
  maxLength?: number;
  /** Shown when the document is empty (Figma "State = empty"). */
  placeholder?: string;
  label?: ReactNode;
  /** Accessible name when there is no visible `label`. */
  'aria-label'?: string;
  description?: ReactNode;
  errorMessage?: ReactNode;
  /** Figma "Toolbar". */
  toolbar?: boolean;
  /** Figma "History" toolbar group. */
  showHistory?: boolean;
  /** Figma "Clear" toolbar group. */
  showClear?: boolean;
  /** Figma "Footer": status text on the left, character count on the right. */
  footer?: boolean;
  /** Left side of the footer, for example "Saved 2 minutes ago". */
  footerText?: ReactNode;
  /** Selection bubble menu (marks, link). */
  bubbleMenu?: boolean;
  /** Insert menu on an empty line. */
  floatingMenu?: boolean;
  /** Slash command menu: the commands, or `false` to turn it off. */
  suggestions?: SuggestionItem[] | false;
  /** Minimum height of the writing area in px. */
  minHeight?: number;
  autoFocus?: boolean;
  className?: string;
}

const shell: Record<RichTextEditorVariant, string> = {
  primary: 'border-secondary bg-primary',
  secondary: 'border-transparent bg-secondary',
};

// Content styling from the Figma anatomy: H5 headings, 3 px quote rule, bg/tertiary code on the code-block shape.
const content = cx(
  '[&_.ProseMirror]:min-h-(--rte-min) [&_.ProseMirror]:px-16 [&_.ProseMirror]:py-12 [&_.ProseMirror]:text-p2 [&_.ProseMirror]:text-primary [&_.ProseMirror]:outline-none',
  '[&_.ProseMirror>*+*]:mt-8 [&_.ProseMirror_li>*+*]:mt-4',
  '[&_h1]:font-heading [&_h1]:text-h4 [&_h2]:font-heading [&_h2]:text-h5 [&_h3]:text-p1 [&_h3]:font-semibold',
  '[&_blockquote]:border-l-3 [&_blockquote]:border-primary [&_blockquote]:pl-12 [&_blockquote]:text-secondary',
  '[&_ul]:list-disc [&_ul]:pl-20 [&_ol]:list-decimal [&_ol]:pl-20',
  '[&_a]:text-link-default [&_a]:underline [&_a]:cursor-pointer',
  '[&_pre]:rounded-(--shape-rich-text-editor-code-block) [&_pre]:bg-tertiary [&_pre]:p-12 [&_pre]:font-code [&_pre]:text-c1 [&_pre]:text-secondary [&_pre]:overflow-x-auto',
  '[&_code]:font-code [&_code]:text-c1 [&_:not(pre)>code]:rounded-4 [&_:not(pre)>code]:bg-tertiary [&_:not(pre)>code]:px-4',
  '[&_.is-editor-empty]:before:pointer-events-none [&_.is-editor-empty]:before:float-left [&_.is-editor-empty]:before:h-0 [&_.is-editor-empty]:before:text-placeholder [&_.is-editor-empty]:before:content-[attr(data-placeholder)]',
  'group-data-disabled:[&_.ProseMirror]:text-disabled group-data-disabled:[&_.is-editor-empty]:before:text-disabled',
);

const fmt = new Intl.NumberFormat('en-US');

function RichTextEditorRoot({
  variant = 'primary',
  value,
  defaultValue = '',
  onChange,
  isDisabled,
  isReadOnly,
  isInvalid,
  isRequired,
  maxLength,
  placeholder = 'Start writing…',
  label,
  'aria-label': ariaLabel,
  description,
  errorMessage,
  toolbar = true,
  showHistory = true,
  showClear = true,
  footer = true,
  footerText,
  bubbleMenu = true,
  floatingMenu = false,
  suggestions,
  minHeight = 120,
  autoFocus,
  className = '',
}: RichTextEditorProps) {
  const [slash, setSlash] = useState<SlashState | null>(null);
  const [labelId, setLabelId] = useState<string>();
  const root = useRef<HTMLDivElement>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] }, link: { openOnClick: false } }),
      Placeholder.configure({ placeholder }),
      ...(suggestions === false
        ? []
        : [Slash.configure({ items: suggestions ?? defaultSuggestionItems, onChange: setSlash })]),
    ],
    content: value ?? defaultValue,
    autofocus: autoFocus ?? false,
    onUpdate: ({ editor: e }) => onChangeRef.current?.(e.isEmpty ? '' : e.getHTML()),
  });

  const editable = !isDisabled && !isReadOnly;
  useEffect(() => {
    editor?.setEditable(editable);
  }, [editor, editable]);
  // Controlled value: only touch the document when it really differs from the outside.
  useEffect(() => {
    if (editor && value !== undefined && value !== (editor.isEmpty ? '' : editor.getHTML()))
      editor.commands.setContent(value, { emitUpdate: false });
  }, [editor, value]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: the label element is re-read when the label changes.
  useEffect(() => {
    setLabelId(root.current?.querySelector('label')?.id);
  }, [label]);
  useEffect(() => {
    editor?.setOptions({
      editorProps: {
        attributes: {
          role: 'textbox',
          'aria-multiline': 'true',
          ...(labelId ? { 'aria-labelledby': labelId } : { 'aria-label': ariaLabel ?? 'Rich text editor' }),
          ...(isDisabled ? { 'aria-disabled': 'true' } : {}),
          ...(isReadOnly ? { 'aria-readonly': 'true' } : {}),
          ...(isInvalid ? { 'aria-invalid': 'true' } : {}),
          ...(isRequired ? { 'aria-required': 'true' } : {}),
          ...(slash
            ? {
                'aria-controls': 'rte-suggestions',
                'aria-activedescendant': slash.items[slash.index]
                  ? `rte-suggestion-${slash.items[slash.index].id}`
                  : '',
              }
            : {}),
        },
      },
    });
  }, [editor, labelId, ariaLabel, isDisabled, isReadOnly, isInvalid, isRequired, slash]);

  const stats = useEditorState({
    editor,
    selector: ({ editor: e }) => {
      const text = e?.getText() ?? '';
      return { chars: text.length, words: text.trim() ? text.trim().split(/\s+/).length : 0 };
    },
  });
  const over = maxLength !== undefined && stats.chars > maxLength;
  const nearLimit = maxLength !== undefined && stats.chars >= maxLength * 0.9;

  return (
    <EditorCtx.Provider value={editor}>
      <EditorContext.Provider value={{ editor }}>
        <AriaTextField
          ref={root}
          aria-label={label ? undefined : (ariaLabel ?? 'Rich text editor')}
          isDisabled={isDisabled}
          isInvalid={isInvalid}
          isRequired={isRequired}
          className={`group flex flex-col gap-8 ${className}`}
        >
          {label && <Label isRequired={isRequired}>{label}</Label>}
          <div
            data-invalid={isInvalid || undefined}
            className={cx(
              'overflow-hidden border rounded-(--shape-rich-text-editor-container)',
              'transition-[border-color,box-shadow] duration-(--duration-fast) ease-standard motion-reduce:transition-none',
              'has-[.ProseMirror-focused]:border-focus has-[.ProseMirror-focused]:outline-1 has-[.ProseMirror-focused]:-outline-offset-1 has-[.ProseMirror-focused]:outline-(--border-color-focus)',
              'data-invalid:border-status-danger group-data-disabled:shadow-none',
              shell[variant],
            )}
          >
            {toolbar && (
              <RteToolbar
                showHistory={showHistory}
                showClear={showClear}
                isDisabled={isDisabled}
                className="w-full border-b border-secondary"
              />
            )}
            <EditorContent editor={editor} className={content} style={{ ['--rte-min' as string]: `${minHeight}px` }} />
            {footer && (
              <div className="flex items-center justify-between gap-12 px-16 pb-12 text-c2 text-secondary group-data-disabled:text-disabled">
                <span>{footerText ?? (isReadOnly ? 'Read only' : null)}</span>
                <span aria-live={nearLimit ? 'polite' : undefined} className={over ? 'text-status-danger' : ''}>
                  {maxLength !== undefined
                    ? `${fmt.format(stats.chars)} / ${fmt.format(maxLength)} characters`
                    : `${fmt.format(stats.chars)} characters, ${fmt.format(stats.words)} ${stats.words === 1 ? 'word' : 'words'}`}
                </span>
              </div>
            )}
          </div>
          {editor && bubbleMenu && editable && <BubbleMenu editor={editor} />}
          {editor && floatingMenu && editable && <FloatingMenu editor={editor} />}
          {slash?.rect &&
            createPortal(
              <div style={{ position: 'fixed', left: slash.rect.left, top: slash.rect.bottom + 8 }} className="z-50">
                <SuggestionMenu items={slash.items} selectedIndex={slash.index} onSelect={slash.command} />
              </div>,
              document.body,
            )}
          {description && <HelperText size="sm">{description}</HelperText>}
          <HelperText type="error" size="sm">
            {errorMessage}
          </HelperText>
        </AriaTextField>
      </EditorContext.Provider>
    </EditorCtx.Provider>
  );
}

/** Figma Rich Text Editor, built on Tiptap. Parts: `.Toolbar`, `.BubbleMenu`, `.FloatingMenu`, `.SuggestionMenu`, `.LinkPopover`. */
export const RichTextEditor = Object.assign(RichTextEditorRoot, {
  Toolbar: RteToolbar,
  BubbleMenu,
  FloatingMenu,
  SuggestionMenu,
  LinkPopover,
});

/** The Tiptap editor instance behind a `RichTextEditor`, for custom parts. */
export type { Editor as RichTextEditorInstance };
