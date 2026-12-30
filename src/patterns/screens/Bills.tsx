import { useState } from 'react';
import { DeviceMobile, Drop, House, Lightning, WifiHigh } from 'lucevias';
import { Badge } from '../../components/Badge/Badge';
import { BalanceCard } from '../../components/BalanceCard/BalanceCard';
import { Button } from '../../components/Button/Button';
import { Checkbox } from '../../components/Checkbox/Checkbox';
import { DescriptionList } from '../../components/DescriptionList/DescriptionList';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { List, ListItem } from '../../components/ListItem/ListItem';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { ResponsiveDialog } from '../../components/ResponsiveDialog/ResponsiveDialog';
import { Section } from '../../components/SectionHeader/SectionHeader';
import { toast, ToastRegion } from '../../components/Toast/Toast';
import { AppScreen, RowIcon, usd } from './parts';

type Bill = (typeof start)[number];
const start = [
  { id: 'water', name: 'Water', icon: <Drop />, amount: 31.4, due: '2 days late', isLate: true, state: 'due' },
  { id: 'power', name: 'Electricity', icon: <Lightning />, amount: 84.2, due: 'Tomorrow', state: 'due' },
  { id: 'phone', name: 'Phone', icon: <DeviceMobile />, amount: 25, due: 'January 5', state: 'due' },
  { id: 'rent', name: 'Rent', icon: <House />, amount: 940, due: 'January 1', state: 'auto' },
  { id: 'internet', name: 'Internet', icon: <WifiHigh />, amount: 45, due: 'January 8', state: 'auto' },
];

/** What needs a hand is on top, what pays itself is below. A payment can't be undone, so it is confirmed first. */
export function Bills({ onBack }: { onBack?: () => void }) {
  const [bills, setBills] = useState(start);
  const [chosen, setChosen] = useState<Bill>(start[0]);
  const [isOpen, setOpen] = useState(false);
  const [isPending, setPending] = useState(false);
  const [auto, setAuto] = useState(false);
  const inState = (state: string) => bills.filter((b) => b.state === state);
  const due = inState('due');

  const pay = () => {
    setPending(true);
    setTimeout(() => {
      setBills((all) => all.map((b) => (b.id === chosen.id ? { ...b, state: 'paid' } : b)));
      setPending(false);
      setOpen(false);
      toast.success(`${chosen.name} is paid`, {
        description: auto ? 'Next time it pays itself.' : undefined,
      });
    }, 900);
  };

  return (
    <AppScreen tone="tinted">
      <PageHeader title="Bills" onBack={onBack ?? (() => {})} backLabel="Back to payments" />
      <Section variant="island">
        <BalanceCard
          variant="plain"
          title="To pay"
          value={due.reduce((all, b) => all + b.amount, 0)}
          currency="USD"
          caption={`${usd(inState('auto').reduce((all, b) => all + b.amount, 0))} more goes by autopay`}
        />
      </Section>
      <Section variant="island" title="Waiting for you" isFlush={due.length > 0}>
        {due.length ? (
          <List aria-label="Waiting for you">
            {due.map((b) => (
              <ListItem
                key={b.id}
                title={b.name}
                description={
                  <>
                    {usd(b.amount, true)} · <span className={b.isLate ? 'text-status-danger' : undefined}>{b.due}</span>
                  </>
                }
                startContent={<RowIcon>{b.icon}</RowIcon>}
                endContent={
                  <Button
                    size="sm"
                    variant="secondary"
                    aria-label={`Pay for ${b.name}`}
                    onPress={() => {
                      setChosen(b);
                      setAuto(false);
                      setOpen(true);
                    }}
                  >
                    Pay
                  </Button>
                }
              />
            ))}
          </List>
        ) : (
          <EmptyState
            variant="success"
            size="sm"
            titleLevel={3}
            title="All paid"
            description="We’ll tell you when a new bill comes."
          />
        )}
      </Section>
      <Section variant="island" title="Autopay" isFlush>
        <List aria-label="Autopay">
          {inState('auto').map((b) => (
            <ListItem
              key={b.id}
              title={b.name}
              description={b.due}
              startContent={<RowIcon>{b.icon}</RowIcon>}
              endContent={<span className="tabular-nums">{usd(b.amount, true)}</span>}
            />
          ))}
        </List>
      </Section>
      {inState('paid').length > 0 && (
        <Section variant="island" title="Paid" isFlush>
          <List aria-label="Paid">
            {inState('paid').map((b) => (
              <ListItem
                key={b.id}
                title={b.name}
                description={`${usd(b.amount, true)} · Today`}
                startContent={<RowIcon>{b.icon}</RowIcon>}
                endContent={<Badge color="success">Paid</Badge>}
              />
            ))}
          </List>
        </Section>
      )}
      <ResponsiveDialog
        isOpen={isOpen}
        onOpenChange={setOpen}
        size="sm"
        title={`Pay for ${chosen.name.toLowerCase()}`}
        footer={
          <>
            <Button variant="secondary" slot="close" isDisabled={isPending}>
              Cancel
            </Button>
            <Button onPress={pay} isPending={isPending}>
              Pay {usd(chosen.amount, true)}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-24">
          <DescriptionList>
            <DescriptionList.Item label="From">Everyday •• 4417</DescriptionList.Item>
            <DescriptionList.Item label="Due">{chosen.due}</DescriptionList.Item>
            <DescriptionList.Item label="Fee">None</DescriptionList.Item>
            <DescriptionList.Item label="Total" isEmphasized>
              {usd(chosen.amount, true)}
            </DescriptionList.Item>
          </DescriptionList>
          <Checkbox size="sm" isSelected={auto} onChange={setAuto} description="You can turn it off at any time">
            Pay it automatically next time
          </Checkbox>
        </div>
      </ResponsiveDialog>
      <ToastRegion />
    </AppScreen>
  );
}
