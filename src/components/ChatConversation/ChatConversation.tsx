import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDown } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { IconButton } from '../IconButton/IconButton';
import { Scroll } from '../Scroll/Scroll';

export interface ChatConversationProps {
  /** Figma "Content": the turns, as `ChatMessage`s (and `ChatTool`, `ChainOfThought` inside them). */
  children?: ReactNode;
  /** Figma "State: empty": shows `empty` in place of the turns. */
  isEmpty?: boolean;
  /** Empty state content, usually a `PromptSuggestion`. Centred in the viewport. */
  empty?: ReactNode;
  /** Figma "Composer": a `PromptInput` pinned under the viewport. */
  composer?: ReactNode;
  /** Figma "ScrollButton": force the jump-to-latest button on or off. Leave unset to show it only while scrolled up. */
  showScrollButton?: boolean;
  /** Where the viewport starts: `bottom` (default) follows the latest turn, `top` starts scrolled up so the jump-to-latest button shows. */
  initialScroll?: 'top' | 'bottom';
  /** A reply is arriving: marks the log busy so a screen reader announces the finished message once, not every token. */
  isStreaming?: boolean;
  /** Accessible name of the log. */
  'aria-label'?: string;
  className?: string;
}

const NEAR_BOTTOM = 24;

/**
 * Figma Chat Conversation: scrolling viewport + composer. Sticks to the bottom while the user is at the bottom,
 * and shows a jump-to-latest button when they scrolled up. The turns sit in a polite `role="log"`.
 * shortcut: "at the bottom" is within 24 px; the content size is watched through its wrapper.
 */
export function ChatConversation({
  children,
  isEmpty,
  empty,
  composer,
  showScrollButton,
  initialScroll = 'bottom',
  isStreaming,
  className = '',
  'aria-label': labelProp,
}: ChatConversationProps) {
  const t = useMessages();
  const label = labelProp ?? t('chatConversation.label');
  const root = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const stick = useRef(initialScroll === 'bottom');
  const [away, setAway] = useState(initialScroll === 'top');

  const scroller = useCallback(() => root.current?.querySelector<HTMLElement>('[data-chat-scroller]'), []);
  const toBottom = useCallback(
    (smooth = false) => {
      const el = scroller();
      if (el)
        el.scrollTo({
          top: el.scrollHeight,
          behavior: smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto',
        });
    },
    [scroller],
  );

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll to the bottom again when the first message replaces the empty state.
  useEffect(() => {
    if (stick.current) toBottom();
    const ro = new ResizeObserver(() => stick.current && toBottom());
    if (content.current) ro.observe(content.current);
    // A composer that grows takes room from the viewport.
    const viewport = scroller();
    if (viewport) ro.observe(viewport);
    return () => ro.disconnect();
  }, [toBottom, scroller, isEmpty]);

  const visible = (showScrollButton ?? away) && !isEmpty;
  return (
    <div
      ref={root}
      className={`flex min-h-0 flex-col overflow-hidden rounded-(--shape-chat-conversation-container) border border-secondary bg-primary ${className}`}
    >
      <div className="relative min-h-0 flex-1">
        <Scroll
          data-chat-scroller=""
          className="size-full"
          onScroll={(e) => {
            const el = e.currentTarget;
            stick.current = el.scrollHeight - el.scrollTop - el.clientHeight <= NEAR_BOTTOM;
            setAway(!stick.current);
          }}
        >
          <div
            ref={content}
            className={`mx-auto flex min-h-full w-full max-w-[760px] flex-col gap-32 px-40 py-24 break-words max-sm:px-16 ${isEmpty ? 'justify-center' : ''}`}
          >
            {isEmpty ? (
              empty
            ) : (
              <div
                role="log"
                aria-label={label}
                aria-live="polite"
                aria-relevant="additions"
                aria-busy={isStreaming || undefined}
                className="flex flex-col gap-32"
              >
                {children}
              </div>
            )}
          </div>
        </Scroll>
        {visible && (
          <IconButton
            variant="outline"
            size="sm"
            aria-label={t('chatConversation.scrollToLatest')}
            icon={<ArrowDown aria-hidden />}
            onPress={() => toBottom(true)}
            className="absolute bottom-12 left-1/2 -translate-x-1/2 rounded-full bg-primary shadow-2"
          />
        )}
      </div>
      {composer && <div className="mx-auto w-full max-w-[760px] shrink-0 px-40 pb-24 max-sm:px-16">{composer}</div>}
    </div>
  );
}
