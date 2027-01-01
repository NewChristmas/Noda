import {
  Children,
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import { flushSync } from 'react-dom';
import {
  TextArea as AriaTextArea,
  TextField as AriaTextField,
  Button as AriaButton,
  type TextFieldProps,
} from 'react-aria-components';
import { ArrowClockwise, ArrowDown, ArrowUp, CaretDown, DotsSixVertical, PencilSimple, Stop, X } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { DRAG_SLOP, isWithoutPointer, MoveMenu } from '../Menu/MoveMenu';
import { isPart } from '../../utils/isPart';

export type PromptInputVariant = 'primary' | 'secondary';
export type PromptInputLayout = 'stacked' | 'compact' | 'inline';
export type PromptInputStatus = 'empty' | 'filled' | 'submitted' | 'streaming' | 'error';

const shells: Record<PromptInputLayout, string> = {
  stacked: 'flex-col gap-8 p-12 rounded-(--shape-prompt-input-shell-stacked)',
  compact: 'items-center gap-8 p-8 rounded-(--shape-prompt-input-shell-compact)',
  inline: 'items-center gap-8 p-12 rounded-(--shape-prompt-input-shell-inline)',
};

const surfaces: Record<PromptInputVariant, string> = {
  primary: 'bg-primary border border-secondary shadow-2',
  secondary: 'bg-fill-secondary border border-transparent',
};

export interface PromptInputProps extends Omit<TextFieldProps, 'children' | 'className' | 'onSubmit'> {
  /** Figma "Variant". */
  variant?: PromptInputVariant;
  /** Figma "Layout". */
  layout?: PromptInputLayout;
  /** Figma "Status". Derived from the value (empty / filled) when omitted. */
  status?: PromptInputStatus;
  placeholder?: string;
  /** Enter (without Shift) or the send button. */
  onSubmit?: (value: string) => void;
  /** The stop button while `status="streaming"`. */
  onStop?: () => void;
  /** Footer text shown in the error status. */
  errorMessage?: ReactNode;
  /** Max height in px before the text area scrolls. */
  maxHeight?: number;
  /** `PromptInput.Attachments`, `PromptInput.Action`, `PromptInput.Footer`. */
  children?: ReactNode;
  className?: string;
}

export function PromptInput({
  variant = 'primary',
  layout = 'stacked',
  status,
  placeholder: placeholderProp,
  onSubmit,
  onStop,
  errorMessage: errorMessageProp,
  maxHeight = 240,
  children,
  className,
  ...props
}: PromptInputProps) {
  const t = useMessages();
  const placeholder = placeholderProp ?? t('promptInput.placeholder');
  const errorMessage = errorMessageProp === undefined ? t('promptInput.error') : errorMessageProp;
  const kids = Children.toArray(children);
  const attachments = kids.filter((c) => isPart(c, PromptInputAttachments));
  const footer = kids.filter((c) => isPart(c, PromptInputFooter));
  const actions = kids.filter((c) => isPart(c, PromptInputAction)) as ReactElement<ActionProps>[];
  const startActions = actions.filter((a) => !a.props.end);
  const endActions = actions.filter((a) => a.props.end);

  // Uncontrolled value is tracked through onChange so `filled` follows typing.
  const [typed, setTyped] = useState(props.defaultValue ?? '');
  const current = props.value ?? typed;
  const resolved: PromptInputStatus = status ?? (current.trim() ? 'filled' : 'empty');
  const busy = resolved === 'submitted' || resolved === 'streaming';
  const send = () => {
    if (resolved === 'filled' || resolved === 'error') onSubmit?.(current);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (!busy) send();
    }
  };

  const sendButton =
    resolved === 'streaming' ? (
      <IconButton size="sm" icon={<Stop aria-hidden />} aria-label={t('promptInput.stop')} onPress={onStop} />
    ) : resolved === 'error' ? (
      <IconButton size="sm" icon={<ArrowClockwise aria-hidden />} aria-label={t('common.retry')} onPress={send} />
    ) : (
      <IconButton
        size="sm"
        icon={<ArrowUp aria-hidden />}
        aria-label={t('common.send')}
        isPending={resolved === 'submitted'}
        isDisabled={resolved === 'empty' || props.isDisabled}
        onPress={send}
      />
    );

  const field = (
    <AriaTextArea
      placeholder={placeholder}
      rows={1}
      onKeyDown={onKeyDown}
      style={{ maxHeight }}
      className="min-w-0 flex-1 resize-none bg-transparent p-4 text-p2 text-primary outline-none [field-sizing:content] placeholder:text-placeholder disabled:text-disabled"
    />
  );

  return (
    <div className={`flex flex-col gap-8 ${className ?? ''}`}>
      <AriaTextField
        aria-label={t('common.message')}
        {...props}
        onChange={(v) => {
          setTyped(v);
          props.onChange?.(v);
        }}
        isInvalid={resolved === 'error' || props.isInvalid}
        aria-busy={resolved === 'submitted' || undefined}
        className={`group flex outline-none ${shells[layout]} ${surfaces[variant]} transition-[border-color,box-shadow] duration-(--duration-fast) ease-standard has-[textarea:focus]:border-focus has-[textarea:focus]:forced-focus-inset has-[textarea:focus]:shadow-[0_0_0_1px_var(--border-color-focus)] data-invalid:border-status-danger data-invalid:has-[textarea:focus]:shadow-[0_0_0_1px_var(--border-color-status-danger)]`}
      >
        {layout === 'stacked' ? (
          <>
            {attachments}
            {field}
            <div className="flex items-end gap-4 [--hit-reach-y:4px]">
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-4">{startActions}</div>
              <div className="flex items-center gap-4 [--hit-reach-y:4px]">
                {endActions}
                {sendButton}
              </div>
            </div>
          </>
        ) : (
          <>
            {startActions}
            {field}
            {endActions}
            {sendButton}
          </>
        )}
      </AriaTextField>
      <div aria-live="polite" className="empty:hidden">
        {resolved === 'error' && <p className="text-c1 break-words text-status-danger">{errorMessage}</p>}
      </div>
      {footer}
    </div>
  );
}

export interface ActionProps {
  icon: ReactNode;
  /** Text label (Figma "Model"): renders a ghost button with a caret instead of an icon button. */
  label?: ReactNode;
  'aria-label': string;
  /** Places the action in the end group, before the send button (Figma "Voice"). */
  end?: boolean;
  isDisabled?: boolean;
  onPress?: () => void;
}

/** Figma "Search", "Model", "Voice": one toolbar action. */
function PromptInputAction({ icon, label, end: _end, ...props }: ActionProps) {
  return label ? (
    <Button variant="ghost" size="sm" {...props}>
      {label}
      <CaretDown aria-hidden className="caret-turn" />
    </Button>
  ) : (
    <IconButton variant="ghost" size="sm" icon={icon} {...props} />
  );
}

/** Figma "Attachments": a row above the text area (use Chat Attachment items). */
function PromptInputAttachments({ children }: { children?: ReactNode }) {
  return <div className="flex flex-wrap gap-8">{children}</div>;
}

/** Figma "Footer": disclaimer text under the shell. */
function PromptInputFooter({ children }: { children?: ReactNode }) {
  return <p className="px-12 text-c1 break-words text-tertiary">{children}</p>;
}

/** Says where a queued prompt has moved to. */
const QueueContext = createContext<(message: string) => void>(() => {});

/** Queued follow-ups above the composer. */
function PromptInputQueue({ children, className }: { children?: ReactNode; className?: string }) {
  const t = useMessages();
  const [message, setMessage] = useState('');
  return (
    <QueueContext.Provider value={setMessage}>
      <ul
        aria-label={t('promptInput.queue')}
        className={`m-0 flex list-none flex-col gap-2 rounded-(--shape-prompt-input-queue-container) border border-secondary bg-primary p-4 ${className ?? ''}`}
      >
        {children}
      </ul>
      {/* An open menu hides the page from screen readers, all but what has this attribute. */}
      <span role="status" data-live-announcer className="sr-only">
        {message}
      </span>
    </QueueContext.Provider>
  );
}

export interface QueueItemProps {
  children?: ReactNode;
  icon?: ReactNode;
  /** Figma "State · dragging". */
  isDragging?: boolean;
  onEdit?: () => void;
  onRemove?: () => void;
  /** Moves the item (-1 up, 1 down): by dragging the handle, from the menu it opens on a press, or with Alt + ArrowUp / ArrowDown. */
  onMove?: (direction: -1 | 1) => void;
}

function PromptInputQueueItem({ children, icon, isDragging, onEdit, onRemove, onMove }: QueueItemProps) {
  const t = useMessages();
  const li = useRef<HTMLLIElement>(null);
  const move = useRef(onMove);
  move.current = onMove;
  const [dragging, setDragging] = useState(false);
  const say = useContext(QueueContext);
  const handle = useRef<HTMLButtonElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const id = useId();
  const hasDragged = useRef(false);
  const isHeld = useRef(false);
  const [place, setPlace] = useState({ index: 0, total: 0, label: '', focusFirst: false });
  const [isMenuOpen, setMenuOpen] = useState(false);

  const findPlace = () => {
    const siblings = [...(li.current?.parentElement?.children ?? [])];
    return { index: siblings.indexOf(li.current!), total: siblings.length };
  };
  const movedFrom = useRef<number>(undefined);
  const moveBy = (direction: -1 | 1) => {
    movedFrom.current = findPlace().index;
    move.current?.(direction);
  };
  // The app moves the item in its data: the new place is known once the list has rendered.
  useEffect(() => {
    if (movedFrom.current === undefined) return;
    const { index, total } = findPlace();
    if (index !== movedFrom.current) say(t('promptInput.moved', { index: index + 1, total }));
    movedFrom.current = undefined;
  });

  // Pointer drag: the item swaps with whichever sibling is under the pointer. Window listeners, because the node moves in the DOM while dragging.
  const startDrag = (e: PointerEvent) => {
    if (e.button !== 0 || !onMove) return;
    e.preventDefault();
    setDragging(true);
    hasDragged.current = false;
    isHeld.current = true;
    const startY = e.clientY;
    const onPointerMove = (ev: globalThis.PointerEvent) => {
      if (Math.abs(ev.clientY - startY) >= DRAG_SLOP) hasDragged.current = true;
      const el = li.current;
      const siblings = el ? [...el.parentElement!.children] : [];
      const from = siblings.indexOf(el!);
      const to = siblings.findIndex((s) => {
        const r = s.getBoundingClientRect();
        return ev.clientY >= r.top && ev.clientY < r.bottom;
      });
      if (to >= 0 && to !== from) flushSync(() => moveBy(to > from ? 1 : -1));
    };
    const end = () => {
      isHeld.current = false;
      setDragging(false);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
    };
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  };

  return (
    <li
      ref={li}
      className={`group flex items-center gap-8 rounded-(--shape-prompt-input-queue-item-container) p-4 text-p3 text-primary transition-colors duration-(--duration-fast) hover:state-hover ${isDragging || dragging ? 'bg-secondary shadow-2' : ''}`}
    >
      <AriaButton
        ref={handle}
        id={`${id}handle`}
        aria-label={t('promptInput.reorder')}
        aria-labelledby={`${id}handle ${id}text`}
        aria-haspopup={onMove ? 'menu' : undefined}
        onPointerDown={startDrag}
        onPress={(e) => {
          // Letting go after a drag is a press too. It can come up to 80 ms after the finger lifts, when the handle is
          // already held again.
          if (!onMove || ((hasDragged.current || isHeld.current) && !isWithoutPointer(e))) return;
          say(''); // The next move may end at the same place, and an unchanged text is not read again.
          setPlace({
            ...findPlace(),
            label: `${t('promptInput.reorder')} ${text.current?.textContent ?? ''}`.trim(),
            focusFirst: isWithoutPointer(e),
          });
          setMenuOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
            e.preventDefault();
            moveBy(e.key === 'ArrowUp' ? -1 : 1);
          }
        }}
        className="hit-area flex size-16 shrink-0 cursor-grab touch-none items-center justify-center rounded-4 text-icon-secondary outline-none data-focus-visible:focus-ring [&_svg]:size-16"
      >
        <DotsSixVertical aria-hidden />
      </AriaButton>
      <MoveMenu
        label={place.label}
        triggerRef={handle}
        focusFirst={place.focusFirst}
        isOpen={isMenuOpen}
        onOpenChange={setMenuOpen}
        onAction={(action) => moveBy(action === 'up' ? -1 : 1)}
        items={[
          { id: 'up', label: t('common.moveUp'), icon: <ArrowUp />, isDisabled: place.index === 0 },
          {
            id: 'down',
            label: t('common.moveDown'),
            icon: <ArrowDown />,
            isDisabled: place.index === place.total - 1,
          },
        ]}
      />
      {icon && <span className="flex shrink-0 text-icon-secondary [&_svg]:size-16">{icon}</span>}
      <span ref={text} id={`${id}text`} className="min-w-0 flex-1 truncate">
        {children}
      </span>
      <span className="flex gap-2 [--hit-x:0px]">
        {onEdit && (
          <IconButton
            variant="ghost"
            size="sm"
            icon={<PencilSimple aria-hidden />}
            aria-label={t('promptInput.edit')}
            onPress={onEdit}
          />
        )}
        {onRemove && (
          <IconButton
            variant="ghost"
            size="sm"
            icon={<X aria-hidden weight="light" />}
            aria-label={t('promptInput.remove')}
            onPress={onRemove}
          />
        )}
      </span>
    </li>
  );
}

export type PromptInputTokenType = 'mention' | 'command' | 'file';

const tokenColors: Record<PromptInputTokenType, string> = {
  mention: 'bg-fill-selected text-accent',
  command: 'bg-accent-green-100 text-accent-green-700',
  file: 'bg-accent-yellow-100 text-accent-yellow-800',
};

export interface TokenProps {
  /** Figma "Type". */
  type?: PromptInputTokenType;
  /** Figma "State · selected". */
  isSelected?: boolean;
  children?: ReactNode;
}

/** Inline @mention, /command or file token. */
function PromptInputToken({ type = 'mention', isSelected, children }: TokenProps) {
  return (
    <span
      className={`inline-flex max-w-full items-center rounded-(--shape-prompt-input-token-container) px-4 text-p3 font-medium ${tokenColors[type]} ${isSelected ? 'outline-2 outline-(color:--background-color-accent)' : ''}`}
    >
      {/* Safari keeps a long word in one piece when it is right in a flex box. */}
      <span className="min-w-0 break-words">{children}</span>
    </span>
  );
}

PromptInput.Attachments = PromptInputAttachments;
PromptInput.Action = PromptInputAction;
PromptInput.Footer = PromptInputFooter;
PromptInput.Token = PromptInputToken;
PromptInput.Queue = Object.assign(PromptInputQueue, { Item: PromptInputQueueItem });
