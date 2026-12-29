import { useId, type ReactNode } from 'react';
import { ArrowClockwise, CloudArrowUp, FileText, Paperclip, Trash, Warning, X, XCircle } from 'lucevias';
import {
  Button as AriaButton,
  DropZone,
  FileTrigger,
  type DropZoneProps as AriaDropZoneProps,
  type FileDropItem,
} from 'react-aria-components';
import { useAppLocale, useMessages } from '../LocaleProvider/useMessages';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { Progress } from '../Progress/Progress';

export type UploadType = 'dropzone' | 'button' | 'pictures';
export type UploadSize = 'md' | 'sm';
export type UploadStatus = 'uploading' | 'complete' | 'error';

export interface UploadFile {
  id: string;
  name: string;
  /** Size in bytes; shown as "2.4 MB" and, while uploading, as "1.2 of 2.4 MB · 50 %". */
  size?: number;
  status: UploadStatus;
  /** 0 to 100, while `uploading`. */
  progress?: number;
  /** Error text, shown in place of the size when `status` is `error`. */
  error?: string;
  /** Image preview (Figma "Preview: image"). Without it the item shows a file icon. */
  previewSrc?: string;
}

const kb = 1000;
const mb = kb * 1000;

/** The texts of a file: its size and progress under the name, and its result for screen readers. */
function useFileText() {
  const t = useMessages();
  const locale = useAppLocale();
  // One decimal for megabytes, none for kilobytes.
  const number = (bytes: number, unit: number) => {
    const digits = unit === mb ? 1 : 0;
    const n = bytes / unit;
    return locale
      ? n.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits })
      : n.toFixed(digits);
  };
  const size = (bytes: number, unit = bytes >= mb ? mb : kb) =>
    t(unit === mb ? 'upload.megabytes' : 'upload.kilobytes', { size: number(bytes, unit) });
  return {
    meta(f: UploadFile) {
      if (f.status === 'error') return f.error ?? t('upload.failed');
      if (f.status === 'complete') return f.size ? size(f.size) : t('upload.uploaded');
      const percent = Math.round(f.progress ?? 0);
      if (!f.size) return `${percent} %`;
      const unit = f.size >= mb ? mb : kb;
      return t('upload.progress', {
        loaded: number((f.size * percent) / 100, unit),
        total: size(f.size, unit),
        percent,
      });
    },
    status(f: UploadFile) {
      if (f.status === 'complete') return t('upload.complete', { name: f.name });
      if (f.status === 'error')
        return t('upload.failedFile', { name: f.name, error: f.error ?? t('upload.failedReason') });
      return '';
    },
  };
}

interface SelectProps {
  /** Called with the files picked in the dialog or dropped on the zone. */
  onSelect?: (files: File[]) => void;
  /** Figma "Accept": for example `['.pdf', '.jpg', '.png']` or `['image/*']`. Also state it in the hint. */
  accept?: string[];
  allowsMultiple?: boolean;
}

// ---------- Dropzone ----------

export interface DropzoneProps extends SelectProps {
  /** Figma "Size": `sm` is the compact, horizontal zone. */
  size?: UploadSize;
  /** Prompt before the browse link. */
  title?: ReactNode;
  /** Text of the browse link. */
  buttonLabel?: string;
  /** Limits, stated up front: "PDF, JPG or PNG, up to 10 MB". */
  hint?: ReactNode;
  /** Figma "invalid": shows `errorMessage` in place of the hint. */
  isInvalid?: boolean;
  errorMessage?: ReactNode;
  isDisabled?: boolean;
  'aria-label'?: string;
  className?: string;
}

export function Dropzone({
  size = 'md',
  title: titleProp,
  buttonLabel: buttonLabelProp,
  hint,
  isInvalid,
  errorMessage,
  isDisabled,
  accept,
  allowsMultiple = true,
  onSelect,
  'aria-label': labelProp,
  className = '',
}: DropzoneProps) {
  const t = useMessages();
  const title = titleProp === undefined ? t('upload.drag') : titleProp;
  const buttonLabel = buttonLabelProp === undefined ? t('upload.browse') : buttonLabelProp;
  const label = labelProp ?? t('upload.label');
  const compact = size === 'sm';
  const onDrop = async (e: Parameters<NonNullable<AriaDropZoneProps['onDrop']>>[0]) => {
    const files = await Promise.all(
      e.items.filter((i): i is FileDropItem => i.kind === 'file').map((i) => i.getFile()),
    );
    if (files.length) onSelect?.(allowsMultiple ? files : files.slice(0, 1));
  };
  return (
    <DropZone
      aria-label={label}
      isDisabled={isDisabled}
      onDrop={onDrop}
      className={`flex items-center rounded-(--shape-dropzone-container) border border-dashed text-center transition-[background-color,border-color,box-shadow] duration-(--duration-fast) ease-standard motion-reduce:transition-none ${
        compact ? 'gap-12 px-16 py-12 text-left' : 'flex-col justify-center gap-8 px-24 py-32'
      } ${
        isDisabled
          ? 'border-disabled bg-state-disabled'
          : isInvalid
            ? 'border-status-danger bg-primary data-drop-target:bg-accent-subtle data-drop-target:border-accent data-drop-target:forced-mark data-drop-target:shadow-[inset_0_0_0_1px_var(--border-color-accent)]'
            : 'border-strong bg-primary data-drop-target:border-accent data-drop-target:forced-mark data-drop-target:bg-accent-subtle data-drop-target:shadow-[inset_0_0_0_1px_var(--border-color-accent)]'
      } ${className}`}
    >
      {({ isDropTarget }) => (
        <>
          <span
            aria-hidden
            className={`flex shrink-0 items-center justify-center rounded-full ${compact ? 'size-36 [&>svg]:size-18' : 'size-48 [&>svg]:size-24'} ${isDisabled ? 'bg-secondary text-icon-disabled' : `${isDropTarget ? 'bg-primary' : isInvalid ? 'bg-status-danger-subtle' : 'bg-accent-subtle'} ${isInvalid && !isDropTarget ? 'text-icon-status-danger' : 'text-icon-accent'}`}`}
          >
            <CloudArrowUp />
          </span>
          <span className={`flex min-w-0 flex-col gap-2 ${compact ? '' : 'items-center'}`}>
            <span
              className={`flex items-center gap-4 text-p2 font-medium ${isDisabled ? 'text-disabled' : 'text-primary'}`}
            >
              {isDropTarget ? t('upload.drop') : title}
              {!isDropTarget && (
                <FileTrigger
                  acceptedFileTypes={accept}
                  allowsMultiple={allowsMultiple}
                  onSelect={(list) => onSelect?.(Array.from(list ?? []))}
                >
                  <AriaButton
                    isDisabled={isDisabled}
                    className="hit-area cursor-default rounded-4 font-normal text-link-default outline-none data-focus-visible:focus-ring data-hovered:text-link-hover data-hovered:underline"
                  >
                    {buttonLabel}
                  </AriaButton>
                </FileTrigger>
              )}
            </span>
            {(hint || (isInvalid && errorMessage)) && (
              <span
                className={`text-p3 ${isDisabled ? 'text-disabled' : isInvalid && errorMessage ? 'text-status-danger' : 'text-secondary'}`}
              >
                {isInvalid && errorMessage ? errorMessage : hint}
              </span>
            )}
          </span>
        </>
      )}
    </DropZone>
  );
}

// ---------- File Item ----------

export interface FileItemProps {
  file: UploadFile;
  /** Figma "Size". */
  size?: UploadSize;
  onCancel?: (file: UploadFile) => void;
  onRetry?: (file: UploadFile) => void;
  onRemove?: (file: UploadFile) => void;
}

export function FileItem({ file, size = 'md', onCancel, onRetry, onRemove }: FileItemProps) {
  const t = useMessages();
  const text = useFileText();
  const sm = size === 'sm';
  const error = file.status === 'error';
  return (
    <div
      className={`flex items-center rounded-(--shape-file-item-container) border ${sm ? 'gap-8 p-8' : 'gap-12 py-12 pr-8 pl-12'} ${error ? 'border-status-danger bg-status-danger-subtle' : 'border-secondary bg-primary'}`}
    >
      <span
        className={`flex shrink-0 items-center justify-center overflow-hidden rounded-(--shape-file-item-preview) text-icon-secondary ${sm ? 'size-28 [&>svg]:size-16' : 'size-40 [&>svg]:size-20'} ${error ? 'bg-primary' : 'bg-fill-secondary'}`}
      >
        {file.previewSrc ? (
          <img src={file.previewSrc} alt="" className="size-full object-cover" />
        ) : (
          <FileText aria-hidden />
        )}
      </span>
      <div className={`flex min-w-0 flex-1 flex-col ${sm ? 'gap-2' : 'gap-4'}`}>
        <span className={`truncate font-medium text-primary ${sm ? 'text-p3' : 'text-p2'}`}>{file.name}</span>
        <span className={`${sm ? 'text-c2' : 'text-p3'} ${error ? 'text-status-danger' : 'text-secondary'}`}>
          {text.meta(file)}
        </span>
        {file.status === 'uploading' && (
          <Progress size="sm" aria-label={t('upload.uploading', { name: file.name })} value={file.progress ?? 0} />
        )}
      </div>
      <span role="status" className="sr-only">
        {text.status(file)}
      </span>
      {file.status === 'uploading' && (
        <IconButton
          variant="ghost"
          size="sm"
          aria-label={t('upload.cancel', { name: file.name })}
          icon={<X weight="light" />}
          onPress={() => onCancel?.(file)}
        />
      )}
      {error && onRetry && (
        <IconButton
          variant="ghost"
          size="sm"
          aria-label={t('upload.retry', { name: file.name })}
          icon={<ArrowClockwise />}
          onPress={() => onRetry(file)}
        />
      )}
      {file.status !== 'uploading' && (
        <IconButton
          variant="ghost"
          size="sm"
          aria-label={t('common.remove', { name: file.name })}
          icon={<Trash />}
          onPress={() => onRemove?.(file)}
        />
      )}
    </div>
  );
}

// ---------- Picture Card ----------

export interface PictureCardProps {
  /** The photo. Omit it to render the "add" tile. */
  file?: UploadFile;
  /** Label of the add tile. */
  buttonLabel?: string;
  isDisabled?: boolean;
  onRemove?: (file: UploadFile) => void;
  onRetry?: (file: UploadFile) => void;
  onSelect?: SelectProps['onSelect'];
  accept?: string[];
  allowsMultiple?: boolean;
}

const tile =
  'relative flex size-96 shrink-0 flex-col items-center justify-center gap-4 overflow-hidden rounded-(--shape-picture-card-container)';

export function PictureCard({
  file,
  buttonLabel: buttonLabelProp,
  isDisabled,
  onRemove,
  onRetry,
  onSelect,
  accept = ['image/*'],
  allowsMultiple = true,
}: PictureCardProps) {
  const t = useMessages();
  const text = useFileText();
  const buttonLabel = buttonLabelProp === undefined ? t('upload.addPhoto') : buttonLabelProp;
  if (!file) {
    return (
      <FileTrigger
        acceptedFileTypes={accept}
        allowsMultiple={allowsMultiple}
        onSelect={(list) => onSelect?.(Array.from(list ?? []))}
      >
        <AriaButton
          isDisabled={isDisabled}
          className={`${tile} cursor-default border border-dashed border-strong bg-fill-secondary text-p3 text-secondary outline-none data-disabled:border-disabled data-disabled:bg-state-disabled data-disabled:text-disabled data-focus-visible:focus-ring data-hovered:border-strong-hover`}
        >
          <CloudArrowUp className="size-24" aria-hidden />
          {buttonLabel}
        </AriaButton>
      </FileTrigger>
    );
  }
  const error = file.status === 'error';
  return (
    <div
      className={`${tile} ${file.status === 'uploading' && !file.previewSrc ? 'bg-(--noda-neutral-800)' : 'bg-fill-secondary'} ${error ? 'border border-status-danger' : ''}`}
    >
      {file.previewSrc && (
        <img src={file.previewSrc} alt={file.name} className="absolute inset-0 size-full object-cover" />
      )}
      {file.status === 'uploading' && (
        <>
          <span aria-hidden className="absolute inset-0 bg-scrim" />
          <div className="relative w-64 [&_[role=progressbar]>div]:bg-(--noda-neutral-50)/30">
            <Progress size="sm" aria-label={t('upload.uploading', { name: file.name })} value={file.progress ?? 0} />
          </div>
        </>
      )}
      {error && (
        <>
          <span aria-hidden className="absolute inset-0 bg-status-danger-subtle opacity-90" />
          <Warning aria-hidden className="relative size-20 text-icon-status-danger" />
          {onRetry ? (
            <AriaButton
              aria-label={t('upload.failedRetry', { name: file.name })}
              onPress={() => onRetry(file)}
              className="hit-area rounded-4 text-p3 text-status-danger outline-none data-focus-visible:focus-ring"
            >
              {t('common.failed')}
            </AriaButton>
          ) : (
            <span className="relative text-p3 text-status-danger">{t('common.failed')}</span>
          )}
        </>
      )}
      {file.status !== 'uploading' && (
        <IconButton
          variant="ghost"
          size="sm"
          aria-label={t('common.remove', { name: file.name })}
          icon={<XCircle weight="fill" />}
          onPress={() => onRemove?.(file)}
          className="absolute top-0 right-0 size-24 rounded-full bg-transparent text-(--noda-neutral-50) [&_svg]:size-16 [&_svg]:drop-shadow-[0_0_2px_rgb(0_0_0/0.6)]"
        />
      )}
      <span role="status" className="sr-only">
        {text.status(file)}
      </span>
    </div>
  );
}

// ---------- Upload ----------

export interface UploadProps
  extends SelectProps,
    Pick<DropzoneProps, 'title' | 'hint' | 'isInvalid' | 'errorMessage' | 'isDisabled'> {
  /** Figma "Type": a dropzone, a plain button, or photo tiles. */
  type?: UploadType;
  /** Figma "Size": `sm` is compact. */
  size?: UploadSize;
  /** Figma "Label": heading of the group, for example "Documents". */
  label?: ReactNode;
  /** Text of the browse link, the attach button or the add tile. */
  buttonLabel?: string;
  /** The files to show. Upload keeps no state: pass progress and status in, handle the events. */
  files?: UploadFile[];
  onCancel?: (file: UploadFile) => void;
  onRetry?: (file: UploadFile) => void;
  onRemove?: (file: UploadFile) => void;
  className?: string;
}

/** Adds files by dropping, picking or as photos. No network: the app uploads and reports each file's `status` and `progress`. */
export function Upload({
  type = 'dropzone',
  size = 'md',
  label,
  buttonLabel,
  files = [],
  title,
  hint,
  isInvalid,
  errorMessage,
  isDisabled,
  accept,
  allowsMultiple = true,
  onSelect,
  onCancel,
  onRetry,
  onRemove,
  className = '',
}: UploadProps) {
  const t = useMessages();
  const labelId = useId();
  const common = { accept, allowsMultiple, onSelect, isDisabled };
  const inline = type === 'pictures' ? undefined : files;
  return (
    <div
      role="group"
      aria-labelledby={label ? labelId : undefined}
      aria-label={label ? undefined : t('upload.label')}
      className={`flex flex-col gap-12 ${className}`}
    >
      {label && (
        <span id={labelId} className="text-p2 font-medium text-primary">
          {label}
        </span>
      )}
      {type === 'dropzone' && (
        <Dropzone
          {...common}
          size={size}
          title={title}
          buttonLabel={buttonLabel}
          hint={hint}
          isInvalid={isInvalid}
          errorMessage={errorMessage}
        />
      )}
      {type === 'button' && (
        <div className="flex flex-col items-start gap-8">
          <FileTrigger
            acceptedFileTypes={accept}
            allowsMultiple={allowsMultiple}
            onSelect={(list) => onSelect?.(Array.from(list ?? []))}
          >
            <Button variant="outline" size={size === 'sm' ? 'sm' : 'md'} isDisabled={isDisabled}>
              <Paperclip />
              {buttonLabel ?? t('upload.attach')}
            </Button>
          </FileTrigger>
          {(hint || (isInvalid && errorMessage)) && (
            <span className={`text-p3 ${isInvalid && errorMessage ? 'text-status-danger' : 'text-secondary'}`}>
              {isInvalid && errorMessage ? errorMessage : hint}
            </span>
          )}
        </div>
      )}
      {type === 'pictures' && (
        <div className="flex flex-wrap gap-12">
          {files.map((f) => (
            <PictureCard key={f.id} file={f} onRemove={onRemove} onRetry={onRetry} />
          ))}
          <PictureCard {...common} buttonLabel={buttonLabel} />
        </div>
      )}
      {inline && inline.length > 0 && (
        <ul className="m-0 flex list-none flex-col gap-8 p-0">
          {inline.map((f) => (
            <li key={f.id} className="enter-rise">
              <FileItem file={f} size={size} onCancel={onCancel} onRetry={onRetry} onRemove={onRemove} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
