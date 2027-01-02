import { useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Dialog, Heading } from 'react-aria-components';
import { ArrowClockwise, ArrowCounterClockwise, Lock } from 'lucevias';
import { Button } from '../Button/Button';
import { useMessages } from '../LocaleProvider/useMessages';
import { PopoverSurface } from '../Popover/Popover';
import { ItemContext } from './context';

export interface ActivityFeedUndoProps {
  /** Undoes the event: then set `isUndone` on its `ActivityFeedItem`. */
  onUndo?: () => void;
  /** Brings the event back. With it the button becomes “Redo” once the event is undone; without it the button goes. */
  onRedo?: () => void;
  /** Later events that go together with this one. They are listed before anything is undone. */
  alsoUndone?: readonly ReactNode[];
  /** What stays as it is, best with the reason: “The email to Northwind: it has been sent”. Listed before anything is undone. */
  notUndone?: readonly ReactNode[];
  /** Why the event can’t be undone at all: “The money has reached the bank”. Shown in place of the button. */
  blocked?: ReactNode;
  /** The question over the lists. */
  title?: ReactNode;
  /** The app is undoing or bringing back: a spinner in the button. */
  isPending?: boolean;
}

/**
 * “Undo” for an `ActivityFeedItem`. When other events go with this one, or something can’t be undone,
 * it says so first and asks; otherwise it undoes at once.
 */
export function ActivityFeedUndo({
  onUndo,
  onRedo,
  alsoUndone = [],
  notUndone = [],
  blocked,
  title,
  isPending,
}: ActivityFeedUndoProps) {
  const t = useMessages();
  const { isUndone, sentenceId, undoneRef } = useContext(ItemContext);
  const [isOpen, setOpen] = useState(false);
  const button = useRef<HTMLSpanElement>(null);
  const id = useId();
  const asks = !isUndone && alsoUndone.length + notUndone.length > 0;
  const isGone = isUndone && !onRedo;

  // The button goes with the focus on it: “Undone” takes the focus, or the keyboard would start from the top of the page.
  const wasPressed = useRef(false);
  useEffect(() => {
    if (!isGone || !wasPressed.current) return;
    wasPressed.current = false;
    if (document.activeElement === document.body) undoneRef?.current?.focus({ preventScroll: true });
  }, [isGone, undoneRef]);

  const undo = () => {
    wasPressed.current = true;
    setOpen(false);
    onUndo?.();
  };

  if (isGone) return null;
  if (blocked && !isUndone) {
    return (
      <p className="m-0 flex min-w-0 gap-4 text-p3 text-secondary">
        <span aria-hidden className="flex h-[1lh] shrink-0 items-center [&_svg]:size-16">
          <Lock />
        </span>
        <span className="min-w-0 wrap-break-word">{blocked}</span>
      </p>
    );
  }
  const lists = [
    { heading: t('activityFeed.alsoUndone'), entries: alsoUndone, icon: <ArrowCounterClockwise /> },
    { heading: t('activityFeed.notUndone'), entries: notUndone, icon: <Lock /> },
  ].filter(({ entries }) => entries.length > 0);
  return (
    <>
      <span ref={button} className="flex max-w-full">
        <Button
          size="sm"
          variant="secondary"
          isPending={isPending}
          aria-describedby={sentenceId}
          aria-haspopup={asks ? 'dialog' : undefined}
          aria-expanded={asks ? isOpen : undefined}
          onPress={isUndone ? onRedo : asks ? () => setOpen(true) : undo}
        >
          {isUndone ? <ArrowClockwise /> : <ArrowCounterClockwise />}
          {isUndone ? t('activityFeed.redo') : t('activityFeed.undo')}
        </Button>
      </span>
      <PopoverSurface
        trigger="DialogTrigger"
        placement="bottom start"
        triggerRef={button}
        isOpen={isOpen && asks}
        onOpenChange={setOpen}
      >
        <Dialog aria-describedby={id} className="flex w-280 max-w-full flex-col gap-16 p-16 outline-none">
          <Heading slot="title" className="m-0 wrap-break-word font-heading text-h5 text-primary">
            {title ?? t('activityFeed.undoTitle')}
          </Heading>
          <div id={id} className="flex flex-col gap-12 text-p2">
            {lists.map(({ heading, entries, icon }) => (
              <div key={heading} className="flex flex-col gap-4">
                <p className="m-0 text-p3 font-medium text-secondary">{heading}</p>
                <ul className="m-0 flex list-none flex-col gap-4 p-0">
                  {entries.map((entry, i) => (
                    <li key={i} className="flex gap-8 text-primary">
                      <span
                        aria-hidden
                        className="flex h-[1lh] shrink-0 items-center text-icon-secondary [&_svg]:size-16"
                      >
                        {icon}
                      </span>
                      <span className="min-w-0 flex-1 text-pretty wrap-break-word">{entry}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap justify-end gap-8">
            <Button slot="close" autoFocus variant="ghost" size="sm">
              {t('common.cancel')}
            </Button>
            <Button size="sm" onPress={undo}>
              {alsoUndone.length
                ? t('activityFeed.undoCount', { count: alsoUndone.length + 1 })
                : t('activityFeed.undo')}
            </Button>
          </div>
        </Dialog>
      </PopoverSurface>
    </>
  );
}
