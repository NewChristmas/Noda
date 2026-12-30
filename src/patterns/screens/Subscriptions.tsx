import { useState } from 'react';
import { Barbell, Cloud, FilmSlate, GameController, MusicNote } from 'lucevias';
import { Alert } from '../../components/Alert/Alert';
import { BalanceCard } from '../../components/BalanceCard/BalanceCard';
import { Button } from '../../components/Button/Button';
import { DescriptionList } from '../../components/DescriptionList/DescriptionList';
import { List, ListItem } from '../../components/ListItem/ListItem';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { ResponsiveDialog } from '../../components/ResponsiveDialog/ResponsiveDialog';
import { Section } from '../../components/SectionHeader/SectionHeader';
import { toast, ToastRegion } from '../../components/Toast/Toast';
import { AppScreen, RowIcon, usd } from './parts';

const subscriptions = [
  { id: 'films', name: 'Film Club', icon: <FilmSlate />, price: 14.99, next: 'Tomorrow', since: 'March 2024' },
  { id: 'music', name: 'Music Family', icon: <MusicNote />, price: 9.99, next: 'January 4', since: 'June 2022' },
  { id: 'gym', name: 'City Gym', icon: <Barbell />, price: 39, next: 'January 9', since: 'January 2026' },
  { id: 'cloud', name: 'Photo Cloud', icon: <Cloud />, price: 2.99, next: 'January 15', since: 'May 2021' },
  { id: 'games', name: 'Game Pass', icon: <GameController />, price: 11.99, next: 'January 21', since: 'October 2025' },
];

/** In the order of the next payment. The yearly sum is here because a small monthly price hides it. */
export function Subscriptions({ onBack }: { onBack?: () => void }) {
  const [stopped, setStopped] = useState<string[]>([]);
  const [isOpen, setOpen] = useState(false);
  const [chosen, setChosen] = useState(subscriptions[0]);
  const active = subscriptions.filter((s) => !stopped.includes(s.id));
  const month = active.reduce((all, s) => all + s.price, 0);
  const isStopped = stopped.includes(chosen.id);

  const allow = (id: string) => setStopped((all) => all.filter((s) => s !== id));
  const stop = () => {
    const { id, name } = chosen;
    setStopped((all) => [...all, id]);
    setOpen(false);
    toast.success(`Payments to ${name} are stopped`, { action: { label: 'Undo', onPress: () => allow(id) } });
  };
  const row = (s: (typeof subscriptions)[number]) => (
    <ListItem
      key={s.id}
      title={s.name}
      description={stopped.includes(s.id) ? 'Payments stopped' : s.next}
      startContent={<RowIcon>{s.icon}</RowIcon>}
      endContent={<span className="tabular-nums">{usd(s.price, true)}</span>}
      onPress={() => {
        setChosen(s);
        setOpen(true);
      }}
    />
  );

  return (
    <AppScreen tone="tinted">
      <PageHeader title="Subscriptions" onBack={onBack ?? (() => {})} backLabel="Back to payments" />
      <Section variant="island">
        <BalanceCard
          variant="plain"
          title="Every month"
          value={month}
          currency="USD"
          caption={`${usd(Math.round(month * 12))} a year`}
        />
      </Section>
      {!stopped.includes('music') && (
        <Alert
          color="warning"
          title="Music Family will cost more"
          description="$12.99 instead of $9.99 from January 4."
        />
      )}
      {active.length > 0 && (
        <Section variant="island" title="Next payments" isFlush>
          <List aria-label="Next payments">{active.map(row)}</List>
        </Section>
      )}
      {stopped.length > 0 && (
        <Section variant="island" title="Stopped" isFlush>
          <List aria-label="Stopped">{subscriptions.filter((s) => stopped.includes(s.id)).map(row)}</List>
        </Section>
      )}
      <ResponsiveDialog
        isOpen={isOpen}
        onOpenChange={setOpen}
        size="sm"
        title={chosen.name}
        footer={
          isStopped ? (
            <Button
              onPress={() => {
                allow(chosen.id);
                setOpen(false);
              }}
            >
              Allow payments
            </Button>
          ) : (
            <>
              <Button variant="danger-soft" onPress={stop}>
                Stop payments
              </Button>
              <Button slot="close">Keep</Button>
            </>
          )
        }
      >
        <div className="flex flex-col gap-24">
          <DescriptionList>
            <DescriptionList.Item label="Price">{usd(chosen.price, true)} a month</DescriptionList.Item>
            <DescriptionList.Item label="Next payment">{isStopped ? 'None' : chosen.next}</DescriptionList.Item>
            <DescriptionList.Item label="Card">Everyday •• 4417</DescriptionList.Item>
            <DescriptionList.Item label="Since">{chosen.since}</DescriptionList.Item>
          </DescriptionList>
          <p className="m-0 text-p2 text-secondary">
            {isStopped
              ? `The card declines payments to ${chosen.name}.`
              : `If you stop, the card declines the next payment. Cancel in ${chosen.name} too, so it closes your plan.`}
          </p>
        </div>
      </ResponsiveDialog>
      <ToastRegion />
    </AppScreen>
  );
}
