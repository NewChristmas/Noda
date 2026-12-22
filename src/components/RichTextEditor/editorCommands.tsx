/** Editor commands and shared helpers: the mark, heading, block and list commands, the toolbar button, link helpers and the editor context. */
import { createContext, useContext, type ReactNode } from 'react';
import { useEditorState, type Editor, type ChainedCommands } from '@tiptap/react';
import {
  Code,
  CodeBlock,
  ListBullets,
  ListNumbers,
  TextB,
  TextHOne,
  TextHThree,
  TextHTwo,
  TextIndent,
  TextItalic,
  TextStrikethrough,
  TextUnderline,
} from 'lucevias';
import { Separator } from '../Separator/Separator';
import { ToggleButton } from '../ToggleButton/ToggleButton';
import { Tooltip } from '../Tooltip/Tooltip';

export const mod = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl+';

// ---------------------------------------------------------------- state shared by the parts

export const useActive = (editor: Editor) =>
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

export type Active = ReturnType<typeof useActive>;

export interface Command {
  id: string;
  label: string;
  shortcut?: string;
  icon: ReactNode;
  active: (a: Active) => boolean;
  run: (chain: ChainedCommands) => ChainedCommands;
}

export const marks: Command[] = [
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
export const headings: Command[] = [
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
export const blocks: Command[] = [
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
export const lists: Command[] = [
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

export function Tool({
  editor,
  cmd,
  active,
  disabled,
}: {
  editor: Editor;
  cmd: Command;
  active: Active;
  disabled?: boolean;
}) {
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

export const Divider = () => (
  <Separator orientation="vertical" variant="secondary" isDecorative className="h-20! self-center" />
);

// ---------------------------------------------------------------- Link popover

export const setLink = (editor: Editor, href: string) =>
  editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
export const unsetLink = (editor: Editor) => editor.chain().focus().extendMarkRange('link').unsetLink().run();

export const linkProps = (editor: Editor, active: Active) => ({
  defaultUrl: active.linkHref,
  isRemovable: active.link,
  onApply: (href: string) => setLink(editor, href),
  onRemove: () => unsetLink(editor),
});

// ---------------------------------------------------------------- Toolbar

export const menuSurface =
  'border border-secondary bg-overlay shadow-3 [&]:rounded-(--shape-rich-text-editor-bubble-menu-container)';

export const EditorCtx = createContext<Editor | null>(null);
export const useEd = (editor?: Editor | null) => {
  const ctx = useContext(EditorCtx);
  return editor ?? ctx;
};
