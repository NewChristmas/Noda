import { createContext, useContext, type ReactNode } from 'react';
import { Atom, WarningCircle } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { Avatar, type AvatarProps } from '../Avatar/Avatar';
import { Button } from '../Button/Button';
import { ChatLoader } from '../ChatLoader/ChatLoader';
import { ChatMessageActions } from '../ChatMessageActions/ChatMessageActions';
import { InlineCitationGroup } from '../InlineCitation/citations';
import { TextShimmer } from '../TextShimmer/TextShimmer';

export type ChatMessageRole = 'user' | 'assistant' | 'system';

const RoleCtx = createContext<ChatMessageRole>('assistant');

export interface ChatMessageProps {
  /** Figma "Role". Also available as `ChatMessage.User`, `.Assistant`, `.System`. */
  role?: ChatMessageRole;
  /** Accessible name of the turn. Defaults to "You", "Assistant" or "System". */
  label?: string;
  /** Figma "Avatar": a boolean (default: on for the assistant) or your own avatar element. */
  avatar?: boolean | ReactNode;
  /** The body: text, or the output of the Markdown component. */
  children?: ReactNode;
  /** Attachments, shown above a user bubble. */
  attachments?: ReactNode;
  /** Sources, shown after an assistant answer (`ChatSources`). An `InlineCitation` in the answer highlights the source with its address. */
  sources?: ReactNode;
  /** Figma "Actions": `ChatMessageActions`. Hidden while the reply is streaming or loading. */
  actions?: ReactNode;
  /** Show the actions only on hover or focus. Default: on for user messages. */
  actionsOnHover?: boolean;
  /** Time of the message, for example "10:42". */
  timestamp?: string;
  /** Machine-readable time for the `<time>` element. */
  dateTime?: string;
  /** Figma "Content: loading": typing dots and a "Thinking…" label in place of the body. */
  isLoading?: boolean;
  /** The reply is still arriving: marks the turn `aria-busy`, shows a caret and hides the actions. */
  isStreaming?: boolean;
  /** Figma "Content: error": message of a failed reply, shown as an alert. */
  error?: ReactNode;
  /** Adds a "Retry" button to the error. */
  onRetry?: () => void;
  className?: string;
}

const names = { user: 'chatMessage.you', assistant: 'common.assistant', system: 'chatMessage.system' } as const;

/** Figma "Avatar": 32 px circle with the assistant mark. */
function ChatAvatar({ className = '', ...props }: AvatarProps) {
  const t = useMessages();
  return (
    <Avatar size={32} icon={<Atom aria-hidden />} aria-label={t('common.assistant')} className={className} {...props} />
  );
}

/** The body of a turn: a bubble for the user, plain full-width text for the assistant, a muted line for the system. ChatMessage already wraps `children` in it. */
function Content({ children, className = '' }: { children?: ReactNode; className?: string }) {
  const role = useContext(RoleCtx);
  const cls =
    role === 'user'
      ? 'max-w-[min(420px,100%)] rounded-(--shape-chat-message-bubble-corner) rounded-br-(--shape-chat-message-bubble-tail) bg-fill-secondary px-16 py-12 text-p2 text-primary'
      : role === 'system'
        ? 'text-center text-p3 text-secondary'
        : 'text-p2 text-primary';
  return <div className={`min-w-0 break-words ${cls} ${className}`}>{children}</div>;
}

const hoverOnlyCls =
  '[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:transition-opacity [@media(hover:hover)]:group-focus-within/msg:opacity-100 [@media(hover:hover)]:group-hover/msg:opacity-100';

function ChatMessageRoot({
  role = 'assistant',
  label,
  avatar,
  children,
  attachments,
  sources,
  actions,
  actionsOnHover,
  timestamp,
  dateTime,
  isLoading,
  isStreaming,
  error,
  onRetry,
  className = '',
}: ChatMessageProps) {
  const t = useMessages();
  const user = role === 'user';
  const showAvatar = avatar ?? role === 'assistant';
  const avatarEl = showAvatar === true ? <ChatAvatar /> : showAvatar || null;
  // The first text line is centred on the 32 px avatar: 20 px line + 6 px top (a 44 px user bubble gets the avatar nudged down instead).
  // A leading Chat Tool has a 28 px header row, so it is pulled up 4 px to centre that row instead. Chain of Thought (Trace) has a 20 px row and needs no nudge.
  const lead =
    !user && avatarEl && role === 'assistant' ? 'pt-6 [&>:first-child:has(>h3:first-child>button)]:-mt-4' : '';

  const body = error ? (
    <div
      role="alert"
      className="flex items-center gap-8 self-stretch rounded-(--shape-chat-message-error) bg-status-danger-subtle px-12 py-8 text-p3 text-status-danger"
    >
      <WarningCircle aria-hidden className="size-16 shrink-0 text-icon-status-danger" />
      <span className="min-w-0 flex-1">{error}</span>
      {onRetry && (
        <Button variant="danger-soft" size="sm" onPress={onRetry}>
          {t('common.retry')}
        </Button>
      )}
    </div>
  ) : isLoading ? (
    <div className={`flex h-20 items-center gap-8 box-content ${lead}`}>
      <ChatLoader.Dots />
      <TextShimmer>{t('chatMessage.thinking')}</TextShimmer>
    </div>
  ) : (
    children != null && (
      <Content className={lead}>
        {children}
        {isStreaming && (
          <span
            aria-hidden
            className="ml-2 inline-block h-16 w-2 translate-y-2 animate-pulse bg-icon-secondary motion-reduce:animate-none"
          />
        )}
      </Content>
    )
  );

  const idle = !isStreaming && !isLoading;
  const footer = idle && (timestamp || actions) && (
    <div className={`flex flex-wrap items-center gap-x-8 ${user ? 'justify-end' : ''}`}>
      {timestamp && (
        <time dateTime={dateTime} className="text-c2 text-tertiary">
          {timestamp}
        </time>
      )}
      {actions && <div className={`max-w-full ${(actionsOnHover ?? user) ? hoverOnlyCls : ''}`}>{actions}</div>}
    </div>
  );

  return (
    <RoleCtx.Provider value={role}>
      <InlineCitationGroup>
        <article
          aria-label={label ?? t(names[role])}
          aria-busy={isStreaming || isLoading || undefined}
          className={`group/msg flex w-full gap-12 enter-rise ${user ? 'items-start justify-end' : role === 'system' ? 'justify-center' : 'items-start'} ${className}`}
        >
          {!user && avatarEl && <span className="shrink-0">{avatarEl}</span>}
          <div
            className={`flex min-w-0 flex-col gap-8 ${user ? 'max-w-full items-end' : role === 'system' ? 'items-center' : 'flex-1'}`}
          >
            {user && attachments}
            {body}
            {!user && !isLoading && sources}
            {footer}
          </div>
          {user && avatarEl && <span className="mt-6 shrink-0">{avatarEl}</span>}
        </article>
      </InlineCitationGroup>
    </RoleCtx.Provider>
  );
}

const User = (props: Omit<ChatMessageProps, 'role'>) => <ChatMessageRoot {...props} role="user" />;
const Assistant = (props: Omit<ChatMessageProps, 'role'>) => <ChatMessageRoot {...props} role="assistant" />;
const System = (props: Omit<ChatMessageProps, 'role'>) => <ChatMessageRoot {...props} role="system" />;

/** One turn of a conversation. Put turns in a Chat Conversation (`role="log"`). */
export const ChatMessage = Object.assign(ChatMessageRoot, {
  User,
  Assistant,
  System,
  Avatar: ChatAvatar,
  Content,
  Actions: ChatMessageActions,
});
