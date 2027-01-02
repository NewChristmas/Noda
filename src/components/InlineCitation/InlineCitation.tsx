import { useRef, useState, type ReactNode } from 'react';
import { Dialog, type PreviewTriggerProps } from 'react-aria-components';
import { useMessages } from '../LocaleProvider/useMessages';
import { Button } from '../Button/Button';
import { HoverCard } from '../HoverCard/HoverCard';
import { PopoverSurface, type PopoverSurfaceProps } from '../Popover/Popover';
import { cx } from '../../utils/cx';
import { parseUrl, useCitationLink } from './citations';

export interface InlineCitationSource {
  /** Link target; its hostname is the trigger label. */
  url: string;
  /** Figma "Title". */
  title: string;
  /** Figma "Description". */
  description?: string;
  /** The passage of the source that the sentence relies on, word for word. The card shows its first two lines, a press shows all of it. */
  quote?: string;
}

export interface InlineCitationProps extends Omit<PreviewTriggerProps, 'children'> {
  /** The sentence that the source supports. It is highlighted while the card is open or the source is pointed at. */
  children?: ReactNode;
  /** The source shown in the card. */
  source: InlineCitationSource;
  /** Trigger label. Defaults to the hostname without `www.`. */
  label?: string;
  /** Side of the trigger the card opens on. */
  placement?: PopoverSurfaceProps['placement'];
}

const hostname = (url: string) => parseUrl(url)?.hostname.replace(/^www\./, '') || url;

function SourceCard({ source, isFull }: { source: InlineCitationSource; isFull?: boolean }) {
  const t = useMessages();
  return (
    <div className="flex w-256 max-w-full flex-col gap-4 p-16 break-words">
      <div className="text-p2 font-medium text-primary">{source.title}</div>
      {source.description && <p className="m-0 text-p2 text-secondary">{source.description}</p>}
      {source.quote && (
        <blockquote cite={source.url} className="m-0 my-4 border-s-2 border-strong ps-12 text-p2 text-primary">
          <span className={cx(!isFull && 'line-clamp-2')}>{source.quote}</span>
        </blockquote>
      )}
      <a
        href={source.url}
        target="_blank"
        rel="noreferrer"
        className="w-fit max-w-full rounded-4 text-p3 text-secondary underline-offset-4 outline-none hover:underline focus-visible:focus-ring"
      >
        {hostname(source.url)}
        <span className="sr-only"> {t('link.newTab')}</span>
      </a>
    </div>
  );
}

/**
 * A source link inside the sentence it supports: a Button secondary as high as a line of text, with the source's title, description and link in a card.
 * Hover or focus previews the card, a press keeps it open with the whole quote. Put the sentence inside to highlight it.
 */
export function InlineCitation({
  children,
  source,
  label,
  placement = 'bottom',
  delay = 10,
  closeDelay = 100,
  isOpen,
  defaultOpen = false,
  onOpenChange,
  isDisabled,
  ...props
}: InlineCitationProps) {
  const trigger = useRef<Element>(null);
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const open = isOpen ?? ownOpen;
  // After a press the card is a dialog of its own, in the place of the preview. `grown`: the preview was there, so it only grows.
  const [pressed, setPressed] = useState<'grown' | 'new'>();
  const isPointedAt = useCitationLink('citation', source.url, open);

  const setOpen = (next: boolean) => {
    setOwnOpen(next);
    if (next !== open) onOpenChange?.(next);
  };
  const surface = { 'aria-label': source.title, placement, showArrow: false, offset: 4 };
  const shape = 'rounded-(--shape-inline-citation-content)!';

  return (
    <>
      {children != null && (
        <>
          <span
            data-highlighted={open || isPointedAt || undefined}
            className="rounded-4 box-decoration-clone break-words transition-[background-color,box-shadow] duration-(--duration-fast) ease-standard data-highlighted:bg-accent-muted data-highlighted:shadow-[0_0_0_2px_var(--background-color-accent-muted)] data-highlighted:forced-highlight motion-reduce:transition-none"
          >
            {children}
          </span>{' '}
        </>
      )}
      <HoverCard
        {...props}
        isDisabled={isDisabled}
        delay={delay}
        closeDelay={closeDelay}
        isOpen={open && !pressed}
        onOpenChange={(next) => {
          // The pointer and the focus leave the button when the dialog takes its place.
          if (open && pressed) return;
          setPressed(undefined);
          setOpen(next);
        }}
      >
        <Button
          variant="secondary"
          size="sm"
          // As high as a line of text, so it neither covers the lines around it nor pushes them apart.
          data-inline-citation
          className="relative -top-1 -my-4 h-auto min-h-20 px-8! align-middle text-c2! [--hit-reach-y:4px]"
          onPress={({ target }) => {
            if (isDisabled) return;
            trigger.current = target;
            setPressed(open ? 'grown' : 'new');
            setOpen(true);
          }}
        >
          {label ?? hostname(source.url)}
        </Button>
        {!pressed && (
          <PopoverSurface {...surface} className={shape}>
            <SourceCard source={source} />
          </PopoverSurface>
        )}
      </HoverCard>
      {pressed && (
        <PopoverSurface
          {...surface}
          trigger="DialogTrigger"
          triggerRef={trigger}
          isOpen={open}
          onOpenChange={setOpen}
          className={cx(shape, pressed === 'grown' && 'data-entering:scale-100! data-entering:opacity-100!')}
        >
          <Dialog aria-label={source.title} className="outline-none">
            <SourceCard source={source} isFull />
          </Dialog>
        </PopoverSurface>
      )}
    </>
  );
}
