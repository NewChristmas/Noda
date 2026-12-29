import type { ReactNode } from 'react';
import { File as FileIcon, FileImage, FilePdf, FileVideo, MusicNote, Play, X } from 'lucevias';
import { Button as AriaButton, DropZone, FileTrigger, type FileDropItem } from 'react-aria-components';
import { useMessages } from '../LocaleProvider/useMessages';
import { Button } from '../Button/Button';

export type ChatAttachmentMedia = 'image' | 'video' | 'document' | 'audio' | 'unknown';

export interface ChatAttachmentProps {
  /** Figma "Media": image and video show a thumbnail, the rest a card. */
  mediaType?: ChatAttachmentMedia;
  /** Figma "Name". */
  name: string;
  /** Figma "Size": type and size under the name, for example "PDF · 824 KB". */
  size?: string;
  /** Thumbnail source (image) or poster (video). */
  src?: string;
  /** Shows the Remove button. Use it in the composer, not on sent messages. */
  onRemove?: () => void;
  /** Document kind: a PDF gets the danger icon box. */
  isPdf?: boolean;
  className?: string;
}

/** Figma "Remove": a 20 px circle in the corner of the attachment. */
function Remove({ name, onPress, className = '' }: { name: string; onPress?: () => void; className?: string }) {
  const t = useMessages();
  return (
    <AriaButton
      aria-label={t('common.remove', { name })}
      onPress={onPress}
      className={`hit-area absolute -top-6 -right-6 z-1 flex size-20 cursor-default items-center justify-center rounded-full bg-inverse text-icon-inverse outline-none data-focus-visible:focus-ring [&_svg]:size-12 ${className}`}
    >
      <X aria-hidden weight="light" />
    </AriaButton>
  );
}

/** An image or video as a 64 px thumbnail; any other file as a card with type icon, name and size. */
function ChatAttachmentRoot({
  mediaType = 'document',
  name,
  size,
  src,
  onRemove,
  isPdf,
  className = '',
}: ChatAttachmentProps) {
  const label = size ? `${name}, ${size}` : name;
  if (mediaType === 'image' || mediaType === 'video') {
    return (
      <div role="group" aria-label={label} className={`group/att relative size-64 shrink-0 ${className}`}>
        <div className="relative flex size-full items-center justify-center overflow-hidden rounded-(--shape-chat-attachment-preview) border border-secondary bg-fill-tertiary text-icon-secondary">
          {src ? (
            <img src={src} alt="" className="absolute inset-0 size-full object-cover" />
          ) : (
            <span className="[&_svg]:size-20">
              {mediaType === 'video' ? <FileVideo aria-hidden /> : <FileImage aria-hidden />}
            </span>
          )}
          {mediaType === 'video' && (
            <span
              aria-hidden
              className="relative flex size-24 items-center justify-center rounded-full bg-inverse text-icon-inverse [&_svg]:size-12"
            >
              <Play />
            </span>
          )}
          <span className="absolute inset-x-0 bottom-0 truncate bg-inverse px-8 py-2 text-c2 text-inverse opacity-0 transition-opacity duration-(--duration-fast) group-focus-within/att:opacity-100 group-hover/att:opacity-100 motion-reduce:transition-none">
            {name}
          </span>
        </div>
        {onRemove && <Remove name={name} onPress={onRemove} />}
      </div>
    );
  }
  const Icon = isPdf ? FilePdf : mediaType === 'audio' ? MusicNote : FileIcon;
  const box = isPdf
    ? 'bg-accent-red-100 text-accent-red-500'
    : mediaType === 'audio'
      ? 'bg-accent-subtle text-icon-accent'
      : 'bg-fill-secondary text-icon-secondary';
  return (
    <div
      role="group"
      aria-label={label}
      className={`relative flex w-220 shrink-0 items-center gap-8 rounded-(--shape-chat-attachment-container) border border-secondary bg-primary p-8 ${className}`}
    >
      <span
        aria-hidden
        className={`flex size-32 shrink-0 items-center justify-center rounded-(--shape-chat-attachment-icon-box) [&_svg]:size-16 ${box}`}
      >
        <Icon />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-p3 font-medium text-primary">{name}</span>
        {size && <span className="truncate text-c2 text-tertiary">{size}</span>}
      </span>
      {onRemove && <Remove name={name} onPress={onRemove} />}
    </div>
  );
}

export const ChatAttachment = Object.assign(ChatAttachmentRoot, { Remove });

/** A wrapping row of attachments. */
export function ChatAttachmentGroup({
  children,
  className = '',
  'aria-label': labelProp,
}: {
  children: ReactNode;
  className?: string;
  'aria-label'?: string;
}) {
  const t = useMessages();
  const label = labelProp ?? t('chatAttachment.label');
  return (
    <div role="group" aria-label={label} className={`flex flex-wrap gap-8 ${className}`}>
      {children}
    </div>
  );
}

export interface ChatAttachmentDropzoneProps {
  /** Called with the files dropped on the zone or picked in the dialog. */
  onSelect?: (files: File[]) => void;
  /** For example `['image/*', '.pdf', 'audio/*']`. */
  accept?: string[];
  allowsMultiple?: boolean;
  /** Figma "Dragging": the drag-over look. Set by a real drag on its own; set it to show the state. */
  isDragging?: boolean;
  title?: ReactNode;
  hint?: ReactNode;
  className?: string;
  'aria-label'?: string;
}

/** Drag-and-drop target for the composer, with a button that opens the file picker. */
function Dropzone({
  onSelect,
  accept,
  allowsMultiple = true,
  isDragging,
  title: titleProp,
  hint: hintProp,
  className = '',
  'aria-label': labelProp,
}: ChatAttachmentDropzoneProps) {
  const t = useMessages();
  const title = titleProp === undefined ? t('chatAttachment.drop') : titleProp;
  const hint = hintProp === undefined ? t('chatAttachment.hint') : hintProp;
  const label = labelProp ?? t('common.attachFiles');
  return (
    <DropZone
      aria-label={label}
      data-dragging={isDragging || undefined}
      onDrop={async (e) => {
        const files = await Promise.all(
          e.items.filter((i): i is FileDropItem => i.kind === 'file').map((i) => i.getFile()),
        );
        if (files.length) onSelect?.(allowsMultiple ? files : files.slice(0, 1));
      }}
      className={`flex flex-col items-center justify-center gap-8 rounded-(--shape-chat-attachment-dropzone-container) border border-dashed border-strong bg-primary px-24 py-24 text-center transition-[background-color,border-color] duration-(--duration-fast) ease-standard motion-reduce:transition-none data-drop-target:border-2 data-drop-target:border-accent data-drop-target:bg-state-selected data-[dragging]:border-2 data-[dragging]:border-accent data-[dragging]:bg-state-selected ${className}`}
    >
      <span className="text-p2 font-medium text-primary">{title}</span>
      <span className="text-p3 text-secondary">{hint}</span>
      <FileTrigger
        acceptedFileTypes={accept}
        allowsMultiple={allowsMultiple}
        onSelect={(list) => onSelect?.(Array.from(list ?? []))}
      >
        <Button variant="outline" size="sm">
          {t('chatAttachment.browse')}
        </Button>
      </FileTrigger>
    </DropZone>
  );
}

/** `ChatAttachmentInput.Dropzone` */
export const ChatAttachmentInput = { Dropzone };
