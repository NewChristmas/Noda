/** The editor toolbar and its link popover. */
import { useState } from 'react';
import { Dialog, DialogTrigger, TextField as AriaTextField } from 'react-aria-components';
import type { Editor } from '@tiptap/react';
import { ArrowClockwise, ArrowCounterClockwise, Eraser, Link as LinkIcon, TrashSimple } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { Input } from '../Input/Input';
import { PopoverSurface } from '../Popover/Popover';
import { ToggleButton } from '../ToggleButton/ToggleButton';
import { ScrollShadow } from '../ScrollShadow/ScrollShadow';
import { Toolbar } from '../Toolbar/Toolbar';
import { Tooltip } from '../Tooltip/Tooltip';

import {
  mod,
  useActive,
  type Command,
  marks,
  headings,
  blocks,
  lists,
  Tool,
  Divider,
  linkProps,
  useEd,
} from './editorCommands';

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
export function LinkPopover({
  defaultUrl = '',
  isRemovable = true,
  onApply,
  onRemove,
  onClose,
  className = '',
}: LinkPopoverProps) {
  const t = useMessages();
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
      <AriaTextField aria-label={t('richTextEditor.linkUrl')} value={url} onChange={setUrl} autoFocus>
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
            {t('richTextEditor.removeLink')}
          </Button>
        )}
        <Button type="submit" size="sm" isDisabled={!url.trim()}>
          {t('common.apply')}
        </Button>
      </div>
    </form>
  );
}

export interface ToolbarProps {
  editor?: Editor | null;
  /** Figma "History" toolbar group: undo and redo. */
  showHistory?: boolean;
  /** Figma "Clear" toolbar group: clear formatting and clear content. */
  showClear?: boolean;
  isDisabled?: boolean;
  className?: string;
}

export function ToolbarInner({
  editor,
  showHistory,
  showClear,
  isDisabled,
  className,
}: Required<Pick<ToolbarProps, 'showHistory' | 'showClear'>> &
  Pick<ToolbarProps, 'isDisabled' | 'className'> & { editor: Editor }) {
  const t = useMessages();
  const a = useActive(editor);
  const off = isDisabled || !a.editable;
  const group = (cmds: Command[]) =>
    cmds.map((c) => <Tool key={c.id} editor={editor} cmd={c} active={a} disabled={off} />);
  return (
    // Figma comment: one row that scrolls sideways and fades at the cut edge, instead of wrapping.
    <ScrollShadow orientation="horizontal" tabIndex={-1} className={`[scrollbar-width:none] ${className ?? ''}`}>
      <Toolbar aria-label={t('richTextEditor.formatting')} variant="plain" className="w-max flex-nowrap">
        {showHistory && (
          <>
            <Tooltip content={t('richTextEditor.undo')} shortcut={`${mod}Z`}>
              <IconButton
                variant="ghost"
                size="sm"
                aria-label={t('richTextEditor.undo')}
                icon={<ArrowCounterClockwise aria-hidden />}
                isDisabled={off || !a.canUndo}
                onPress={() => editor.chain().focus().undo().run()}
              />
            </Tooltip>
            <Tooltip content={t('richTextEditor.redo')} shortcut={`${mod}⇧Z`}>
              <IconButton
                variant="ghost"
                size="sm"
                aria-label={t('richTextEditor.redo')}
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
          <Tooltip content={t('common.link')} shortcut={`${mod}K`}>
            <ToggleButton
              variant="ghost"
              size="sm"
              isIconOnly
              aria-label={t('common.link')}
              isDisabled={off}
              isSelected={a.link}
            >
              <LinkIcon aria-hidden />
            </ToggleButton>
          </Tooltip>
          <PopoverSurface
            showArrow={false}
            placement="bottom start"
            className="rounded-(--shape-rich-text-editor-link-popover-container)!"
          >
            <Dialog aria-label={t('common.link')} className="outline-none">
              {({ close }) => <LinkPopover {...linkProps(editor, a)} onClose={close} />}
            </Dialog>
          </PopoverSurface>
        </DialogTrigger>
        {showClear && (
          <>
            <Divider />
            <Tooltip content={t('richTextEditor.clearFormatting')}>
              <IconButton
                variant="ghost"
                size="sm"
                aria-label={t('richTextEditor.clearFormatting')}
                icon={<Eraser aria-hidden />}
                isDisabled={off}
                onPress={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
              />
            </Tooltip>
            <Tooltip content={t('richTextEditor.clearContent')}>
              <IconButton
                variant="ghost"
                size="sm"
                aria-label={t('richTextEditor.clearContent')}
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
export function RteToolbar({ editor: prop, showHistory = true, showClear = true, ...rest }: ToolbarProps) {
  const editor = useEd(prop);
  return editor ? <ToolbarInner editor={editor} showHistory={showHistory} showClear={showClear} {...rest} /> : null;
}

// ---------------------------------------------------------------- Bubble and floating menus
