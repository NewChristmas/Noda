import { useState } from 'react';
import { ShieldWarning } from 'lucevias';
import { Button } from '../../components/Button/Button';
import { DescriptionList } from '../../components/DescriptionList/DescriptionList';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { Section } from '../../components/SectionHeader/SectionHeader';
import { AppScreen, IconBadge } from './parts';

/** One question and two plain answers. It says first that the money is still here, because that is the main worry. */
export function WasItYou({ onDone }: { onDone?: () => void }) {
  const [answer, setAnswer] = useState<'yes' | 'no'>();
  const [isPending, setPending] = useState(false);
  const block = () => {
    setPending(true);
    setTimeout(() => {
      setPending(false);
      setAnswer('no');
    }, 900);
  };

  if (answer)
    return (
      <AppScreen>
        <EmptyState
          variant="success"
          size="fullscreen"
          titleLevel={1}
          title={answer === 'no' ? 'The card is blocked' : 'The payment went through'}
          description={
            answer === 'no'
              ? 'Nobody can pay with it, and the $349 stays with you. A new card arrives by January 4.'
              : 'Thanks for checking. We won’t ask about this shop again.'
          }
          actions={
            <>
              <Button autoFocus size="lg" onPress={() => (onDone ? onDone() : setAnswer(undefined))}>
                Done
              </Button>
              {answer === 'no' && (
                <Button size="lg" variant="secondary">
                  Chat with us
                </Button>
              )}
            </>
          }
          className="flex-1 px-0!"
        />
      </AppScreen>
    );

  return (
    <AppScreen>
      <div className="flex flex-1 flex-col items-center justify-center gap-24">
        <EmptyState
          size="lg"
          titleLevel={1}
          title="Was it you?"
          description="We paused a payment that is not like your usual ones. Your money is still here."
          media={
            <IconBadge>
              <ShieldWarning />
            </IconBadge>
          }
          className="p-0!"
        />
        <Section variant="filled" aria-label="Payment">
          <DescriptionList>
            <DescriptionList.Item label="Amount" isEmphasized>
              $349.00
            </DescriptionList.Item>
            <DescriptionList.Item label="Shop">Camera Shop, online</DescriptionList.Item>
            <DescriptionList.Item label="Time">Today, 03:12</DescriptionList.Item>
            <DescriptionList.Item label="Place">Oslo, Norway</DescriptionList.Item>
            <DescriptionList.Item label="Card">Everyday •• 4417</DescriptionList.Item>
          </DescriptionList>
        </Section>
      </div>
      <div className="flex flex-col gap-8">
        <Button size="lg" fullWidth isDisabled={isPending} onPress={() => setAnswer('yes')}>
          Yes, it was me
        </Button>
        <Button size="lg" variant="danger-soft" fullWidth isPending={isPending} onPress={block}>
          No, block the card
        </Button>
      </div>
    </AppScreen>
  );
}
