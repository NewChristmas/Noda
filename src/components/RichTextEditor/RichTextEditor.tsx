import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { TextField as AriaTextField } from 'react-aria-components';
import { EditorContent, EditorContext, useEditor, useEditorState, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { useAppLocale, useMessages } from '../LocaleProvider/useMessages';
import { HelperText } from '../HelperText/HelperText';
import { Label } from '../Label/Label';
import { cx } from '../../utils/cx';

import { EditorCtx } from './editorCommands';
import { LinkPopover, RteToolbar } from './EditorToolbar';
import { BubbleMenu, FloatingMenu } from './EditorMenus';
import {
  type SuggestionItem,
  localizedItems,
  SuggestionMenu,
  type SlashState,
  Slash,
  SlashMenu,
} from './EditorSuggestions';

export type { LinkPopoverProps } from './EditorToolbar';
export type { SuggestionItem, SuggestionMenuProps } from './EditorSuggestions';
export { defaultSuggestionItems } from './EditorSuggestions';

export type RichTextEditorVariant = 'primary' | 'secondary';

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
  secondary: 'border-transparent bg-fill-secondary',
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
  placeholder: placeholderProp,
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
  const t = useMessages();
  const placeholder = placeholderProp ?? t('richTextEditor.placeholder');
  const [slash, setSlash] = useState<SlashState | null>(null);
  const [labelId, setLabelId] = useState<string>();
  const root = useRef<HTMLDivElement>(null);
  const locale = useAppLocale() ?? 'en-US';
  const fmt = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  // The editor is created once; it reads its texts from here, so they follow a change of language.
  const texts = useRef({ placeholder, items: suggestions || [] });
  texts.current = { placeholder, items: suggestions || localizedItems(t) };
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] }, link: { openOnClick: false } }),
      Placeholder.configure({ placeholder: () => texts.current.placeholder }),
      ...(suggestions === false ? [] : [Slash.configure({ items: () => texts.current.items, onChange: setSlash })]),
    ],
    content: value ?? defaultValue,
    autofocus: autoFocus ?? false,
    onUpdate: ({ editor: e }) => onChangeRef.current?.(e.isEmpty ? '' : e.getHTML()),
  });

  const locked = isReadOnly && !isDisabled;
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
          ...(labelId ? { 'aria-labelledby': labelId } : { 'aria-label': ariaLabel ?? t('richTextEditor.label') }),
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
  }, [editor, labelId, ariaLabel, isDisabled, isReadOnly, isInvalid, isRequired, slash, t]);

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
          aria-label={label ? undefined : (ariaLabel ?? t('richTextEditor.label'))}
          isDisabled={isDisabled}
          isInvalid={isInvalid}
          isRequired={isRequired}
          isReadOnly={locked}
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
              locked ? 'border-secondary bg-transparent forced-colors:border-dashed' : shell[variant],
            )}
          >
            {toolbar && !locked && (
              <RteToolbar
                showHistory={showHistory}
                showClear={showClear}
                isDisabled={isDisabled}
                className="w-full border-b border-secondary"
              />
            )}
            <EditorContent editor={editor} className={content} style={{ ['--rte-min' as string]: `${minHeight}px` }} />
            {footer && (
              <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-4 px-16 pb-12 text-c2 text-secondary group-data-disabled:text-disabled">
                <span className="min-w-0 wrap-anywhere">
                  {footerText ?? (isReadOnly ? t('richTextEditor.readOnly') : null)}
                </span>
                <span
                  aria-live={nearLimit ? 'polite' : undefined}
                  className={`ms-auto ${over ? 'text-status-danger' : ''}`}
                >
                  {maxLength !== undefined
                    ? t('richTextEditor.charactersOf', { count: fmt.format(stats.chars), max: fmt.format(maxLength) })
                    : `${t('richTextEditor.characters', { count: fmt.format(stats.chars) })}, ${t('richTextEditor.words', { count: stats.words })}`}
                </span>
              </div>
            )}
          </div>
          {editor && bubbleMenu && editable && <BubbleMenu editor={editor} />}
          {editor && floatingMenu && editable && <FloatingMenu editor={editor} />}
          {slash && <SlashMenu state={slash} />}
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
