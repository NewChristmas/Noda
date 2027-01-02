import type { PreviewTriggerProps } from 'react-aria-components';
import { useMessages } from '../LocaleProvider/useMessages';
import { Button } from '../Button/Button';
import { HoverCard } from '../HoverCard/HoverCard';
import { PopoverSurface, type PopoverSurfaceProps } from '../Popover/Popover';

export interface InlineCitationSource {
  /** Link target; its hostname is the trigger label. */
  url: string;
  /** Figma "Title". */
  title: string;
  /** Figma "Description". */
  description?: string;
}

export interface InlineCitationProps extends Omit<PreviewTriggerProps, 'children'> {
  /** The source shown in the card. */
  source: InlineCitationSource;
  /** Trigger label. Defaults to the hostname without `www.`. */
  label?: string;
  /** Side of the trigger the card opens on. */
  placement?: PopoverSurfaceProps['placement'];
}

/** A model can give an address without `https://`, or one that is not an address at all: that one is shown as it is. */
const hostname = (url: string) => {
  try {
    return new URL(/^[a-z]+:/i.test(url) ? url : `https://${url}`).hostname.replace(/^www\./, '') || url;
  } catch {
    return url;
  }
};

/** A source link inside the sentence it supports: a Hover Card on a Button secondary sm, with the source's title, description and link. */
export function InlineCitation({
  source,
  label,
  placement = 'bottom',
  delay = 10,
  closeDelay = 100,
  ...props
}: InlineCitationProps) {
  const t = useMessages();
  const host = hostname(source.url);
  return (
    <HoverCard {...props} delay={delay} closeDelay={closeDelay}>
      <Button variant="secondary" size="sm" className="-my-6 align-middle">
        {label ?? host}
      </Button>
      <PopoverSurface
        aria-label={source.title}
        placement={placement}
        showArrow={false}
        offset={4}
        className="rounded-(--shape-inline-citation-content)!"
      >
        <div className="flex w-256 max-w-full flex-col gap-4 p-16 break-words">
          <div className="text-p2 font-medium text-primary">{source.title}</div>
          {source.description && <p className="m-0 text-p2 text-secondary">{source.description}</p>}
          <a
            href={source.url}
            target="_blank"
            rel="noreferrer"
            className="w-fit max-w-full rounded-4 text-p3 text-secondary underline-offset-4 outline-none hover:underline focus-visible:focus-ring"
          >
            {host}
            <span className="sr-only"> {t('link.newTab')}</span>
          </a>
        </div>
      </PopoverSurface>
    </HoverCard>
  );
}
