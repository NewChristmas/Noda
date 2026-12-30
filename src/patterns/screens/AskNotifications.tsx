import { useState } from 'react';
import { ArrowDownLeft } from 'lucevias';
import { Button } from '../../components/Button/Button';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { List, ListItem } from '../../components/ListItem/ListItem';
import { ResponsiveDialog } from '../../components/ResponsiveDialog/ResponsiveDialog';
import { Section } from '../../components/SectionHeader/SectionHeader';
import { toast, ToastRegion } from '../../components/Toast/Toast';
import { AppScreen, RowIcon } from './parts';

/** Asks at the moment when the answer is useful, and shows the very message the person will get. */
export function AskNotifications({ onDone }: { onDone?: () => void }) {
  const [isOpen, setOpen] = useState(true);
  const [isPending, setPending] = useState(false);
  // Here the app opens the system window and waits for the answer.
  const turnOn = () => {
    setPending(true);
    setTimeout(() => {
      setPending(false);
      setOpen(false);
      toast.success('Notifications are on');
    }, 900);
  };
  return (
    <AppScreen>
      <EmptyState
        variant="success"
        size="fullscreen"
        titleLevel={1}
        title="$120 is on its way"
        description="Maria Sokolova gets it today, before 18:00."
        actions={
          <Button size="lg" onPress={onDone}>
            Done
          </Button>
        }
        className="flex-1 px-0!"
      />
      <ResponsiveDialog
        isOpen={isOpen}
        onOpenChange={setOpen}
        size="sm"
        title="Know when Maria gets it?"
        description="We write only about your money. No ads."
        footer={
          <>
            <Button variant="secondary" slot="close" isDisabled={isPending}>
              Not now
            </Button>
            <Button isPending={isPending} onPress={turnOn}>
              Turn on notifications
            </Button>
          </>
        }
      >
        <Section variant="filled" aria-label="Example of a notification" isFlush>
          <List aria-label="Example of a notification">
            <ListItem
              title="Maria got $120"
              description="Your transfer arrived"
              startContent={
                <RowIcon>
                  <ArrowDownLeft />
                </RowIcon>
              }
              endContent={<span className="font-regular text-secondary">17:42</span>}
              className="bg-transparent!"
            />
          </List>
        </Section>
      </ResponsiveDialog>
      <ToastRegion />
    </AppScreen>
  );
}
