/** Bubble menu (on a selection) and floating menu (on an empty line). */
import { useEffect, useState } from 'react';
import type { Editor } from '@tiptap/react';
import { BubbleMenu as TiptapBubbleMenu, FloatingMenu as TiptapFloatingMenu } from '@tiptap/react/menus';
import { Link as LinkIcon } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { ToggleButton } from '../ToggleButton/ToggleButton';
import { Toolbar } from '../Toolbar/Toolbar';
import { Tooltip } from '../Tooltip/Tooltip';

import {
  mod,
  useActive,
  marks,
  headings,
  blocks,
  lists,
  Tool,
  Divider,
  linkProps,
  menuSurface,
  useEd,
} from './editorCommands';
import { LinkPopover } from './EditorToolbar';

export interface MenuProps {
  editor?: Editor | null;
  /** Render the menu in place instead of following the selection (docs and tests). */
  isStatic?: boolean;
}

export function BubbleBody({ editor }: { editor: Editor }) {
  const t = useMessages();
  const a = useActive(editor);
  const [linking, setLinking] = useState(false);
  useEffect(() => {
    if (a.selectionEmpty) setLinking(false);
  }, [a.selectionEmpty]);
  if (linking) return <LinkPopover {...linkProps(editor, a)} onClose={() => setLinking(false)} />;
  return (
    <Toolbar
      aria-label={t('richTextEditor.selection')}
      className="flex-nowrap p-4! [--radius-outer:var(--shape-rich-text-editor-bubble-menu-container)]!"
    >
      {marks.slice(0, 4).map((c) => (
        <Tool key={c.id} editor={editor} cmd={c} active={a} />
      ))}
      <Divider />
      <Tooltip content={t('common.link')} shortcut={`${mod}K`}>
        <ToggleButton
          variant="ghost"
          size="sm"
          isIconOnly
          aria-label={t('common.link')}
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
export function BubbleMenu({ editor: prop, isStatic }: MenuProps) {
  const editor = useEd(prop);
  if (!editor) return null;
  const body = (
    <div className={`w-max ${menuSurface}`}>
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

export function FloatingBody({ editor }: { editor: Editor }) {
  const t = useMessages();
  const a = useActive(editor);
  return (
    <Toolbar
      aria-label={t('richTextEditor.insert')}
      className="flex-nowrap p-4! [--radius-outer:var(--shape-rich-text-editor-bubble-menu-container)]!"
    >
      {[...headings.slice(0, 2), ...lists, ...blocks].map((c) => (
        <Tool key={c.id} editor={editor} cmd={c} active={a} />
      ))}
    </Toolbar>
  );
}

/** Figma Rich Text Editor Floating Menu: insert toolbar on an empty line. */
export function FloatingMenu({ editor: prop, isStatic }: MenuProps) {
  const editor = useEd(prop);
  if (!editor) return null;
  const body = (
    <div className={`w-max ${menuSurface} [&]:rounded-(--shape-rich-text-editor-floating-menu-container)`}>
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
