import { useState, type ReactNode } from 'react';
import { CaretDown, FileText } from 'lucevias';
import {
  Button as AriaButton,
  Disclosure,
  DisclosurePanel,
  Heading,
  Link as AriaLink,
  PreviewTrigger,
} from 'react-aria-components';
import { useMessages } from '../LocaleProvider/useMessages';
import { useCitedSource, useHasCited } from '../InlineCitation/citations';
import { PopoverSurface } from '../Popover/Popover';
import { cx } from '../../utils/cx';

export type ChatSourceType = 'url' | 'document';

export interface ChatSourceProps {
  /** Figma "Type". */
  sourceType?: ChatSourceType;
  /** Figma "Title": the domain or the document name, not the full URL. */
  title: string;
  href?: string;
  /** Site icon; without it the initial of the title is shown. */
  faviconUrl?: string;
  /** Preview card: heading of the page. Defaults to `title`. */
  pageTitle?: string;
  /** Preview card: up to three lines of description or, for a document, its type and size. */
  description?: ReactNode;
  /** Set to false to skip the preview card. */
  showPreview?: boolean;
  className?: string;
}

export interface ChatSourceIconProps {
  sourceType?: ChatSourceType;
  /** Figma "Initial": the fallback letter. */
  title: string;
  faviconUrl?: string;
  className?: string;
}

/** Figma "Initial": a 16 px circle with the site icon, the initial as fallback, or a document icon. */
function Icon({ sourceType = 'url', title, faviconUrl, className = '' }: ChatSourceIconProps) {
  const [failed, setFailed] = useState(false);
  return (
    <span
      aria-hidden
      className={`flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-tertiary text-c4 text-secondary uppercase [&_svg]:size-10 ${className}`}
    >
      {sourceType === 'document' ? (
        <FileText />
      ) : faviconUrl && !failed ? (
        <img src={faviconUrl} alt="" onError={() => setFailed(true)} className="size-full object-cover" />
      ) : (
        title.trim()[0]
      )}
    </span>
  );
}

/** Figma "Chat Source Preview": 300 px card with domain, title and description. */
function Preview({
  sourceType = 'url',
  title,
  pageTitle,
  description,
  faviconUrl,
}: Pick<ChatSourceProps, 'sourceType' | 'title' | 'pageTitle' | 'description' | 'faviconUrl'>) {
  return (
    <PopoverSurface
      aria-label={pageTitle ?? title}
      placement="top"
      showArrow={false}
      className="rounded-(--shape-chat-source-preview-container)!"
    >
      <div className="flex w-300 max-w-full flex-col gap-4 p-12 break-words">
        <span className="flex items-center gap-8 text-c2 text-tertiary">
          <Icon sourceType={sourceType} title={title} faviconUrl={faviconUrl} />
          <span className="min-w-0 break-words">{title}</span>
        </span>
        <span className="text-p2 font-medium text-primary">{pageTitle ?? title}</span>
        {description && <span className="line-clamp-3 text-p3 text-secondary">{description}</span>}
      </div>
    </PopoverSurface>
  );
}

const chip =
  'hit-area inline-flex max-w-full cursor-default items-center gap-4 rounded-(--shape-chat-source-container) bg-fill-secondary px-8 py-4 text-c2 text-secondary no-underline outline-none transition-[background-color,box-shadow] duration-(--duration-fast) ease-standard motion-reduce:transition-none data-hovered:state-hover data-pressed:state-pressed data-focus-visible:focus-ring';

/** Its `InlineCitation` is pointed at. */
const cited = 'bg-accent-muted! text-primary! forced-mark';

/** Inline citation chip for a URL or a document, with a preview card on hover and focus. */
function ChatSourceRoot({
  sourceType = 'url',
  title,
  href,
  faviconUrl,
  pageTitle,
  description,
  showPreview = true,
  className = '',
}: ChatSourceProps) {
  const t = useMessages();
  const { isCited, sourceProps } = useCitedSource(href);
  const link = (
    <AriaLink
      {...sourceProps}
      data-highlighted={isCited || undefined}
      href={href}
      aria-label={t('chatSource.label', { title })}
      target={href ? '_blank' : undefined}
      rel={href ? 'noreferrer' : undefined}
      className={cx(chip, isCited && cited, className)}
    >
      <Icon sourceType={sourceType} title={title} faviconUrl={faviconUrl} />
      <span className="truncate">{title}</span>
    </AriaLink>
  );
  if (!showPreview) return link;
  return (
    <PreviewTrigger>
      {link}
      <Preview
        sourceType={sourceType}
        title={title}
        pageTitle={pageTitle}
        description={description}
        faviconUrl={faviconUrl}
      />
    </PreviewTrigger>
  );
}

export const ChatSource = Object.assign(ChatSourceRoot, { Icon, Preview });

export type ChatSourcesTrigger = 'label' | 'favicons';

export interface ChatSourcesProps {
  sources: ChatSourceProps[];
  /** Figma "Trigger": `label` is text only ("Used 4 sources"), `favicons` stacks the site icons before the count. */
  trigger?: ChatSourcesTrigger;
  /** Trigger text. Defaults to "N sources" (`favicons`) or "Used N sources" (`label`). */
  label?: string;
  /** Figma "Expanded". */
  defaultExpanded?: boolean;
  isExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  className?: string;
}

/** Grouped citations behind a collapsible trigger. Group three or more sources. */
export function ChatSources({
  sources,
  trigger = 'favicons',
  label,
  defaultExpanded,
  isExpanded,
  onExpandedChange,
  className = '',
}: ChatSourcesProps) {
  const t = useMessages();
  const isCited = useHasCited(sources.map((s) => s.href));
  const text = label ?? t(trigger === 'label' ? 'chatSource.used' : 'chatSource.count', { count: sources.length });
  return (
    <Disclosure
      defaultExpanded={defaultExpanded}
      isExpanded={isExpanded}
      onExpandedChange={onExpandedChange}
      className={`group flex flex-col gap-8 ${className}`}
    >
      <Heading level={3} className="m-0">
        <AriaButton
          slot="trigger"
          className={cx(
            isCited && 'group-not-data-expanded:bg-accent-muted! group-not-data-expanded:text-primary!',
            'hit-area inline-flex max-w-full cursor-default items-center gap-4 rounded-(--shape-chat-sources-trigger) bg-fill-secondary py-4 pr-8 pl-8 text-left text-c2 text-secondary outline-none transition-[background-color,box-shadow] duration-(--duration-fast) ease-standard data-hovered:state-hover data-pressed:state-pressed data-focus-visible:focus-ring motion-reduce:transition-none',
          )}
        >
          {trigger === 'favicons' && (
            <span aria-hidden className="flex shrink-0">
              {sources.slice(0, 3).map((s, i) => (
                <ChatSource.Icon
                  key={i}
                  sourceType={s.sourceType}
                  title={s.title}
                  faviconUrl={s.faviconUrl}
                  className={`ring-1 ring-(--background-color-primary) ${i ? '-ml-6' : ''}`}
                />
              ))}
            </span>
          )}
          <span className="min-w-0 break-words">{text}</span>
          <CaretDown
            aria-hidden
            className="size-12 shrink-0 text-icon-secondary transition-transform duration-(--duration-fast) group-data-expanded:rotate-180 motion-reduce:transition-none"
          />
        </AriaButton>
      </Heading>
      <DisclosurePanel>
        <ul className="m-0 flex list-none flex-wrap gap-8 p-0">
          {sources.map((s, i) => (
            <li key={i} className="flex max-w-full">
              <ChatSource {...s} />
            </li>
          ))}
        </ul>
      </DisclosurePanel>
    </Disclosure>
  );
}
