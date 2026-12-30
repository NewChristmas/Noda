import { useState } from 'react';
import { Plus } from 'lucevias';
import { Avatar, AvatarGroup } from '../../components/Avatar/Avatar';
import { BalanceCard } from '../../components/BalanceCard/BalanceCard';
import { Button } from '../../components/Button/Button';
import { DescriptionList } from '../../components/DescriptionList/DescriptionList';
import { List, ListItem } from '../../components/ListItem/ListItem';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { ResponsiveDialog } from '../../components/ResponsiveDialog/ResponsiveDialog';
import { Section } from '../../components/SectionHeader/SectionHeader';
import { toast, ToastRegion } from '../../components/Toast/Toast';
import { AppScreen, everyone, MainAction, people, usd, type Expense, type Person } from './parts';

export const tripExpenses: Expense[] = [
  {
    id: 'dinner',
    title: 'Dinner by the river',
    date: 'Today',
    paidBy: 'me',
    shares: { me: 32, maria: 32, leo: 32, kim: 32 },
  },
  { id: 'boat', title: 'Boat tickets', date: 'Today', paidBy: 'maria', shares: { me: 18, maria: 18, kim: 18 } },
  {
    id: 'flat',
    title: 'Apartment',
    date: 'Yesterday',
    paidBy: 'kim',
    shares: { me: 75, maria: 75, leo: 75, kim: 75 },
  },
  {
    id: 'car',
    title: 'Car for two days',
    date: 'Yesterday',
    paidBy: 'me',
    shares: { me: 21, maria: 21, leo: 21, kim: 21 },
  },
];

const total = (e: Expense) => Object.values(e.shares).reduce((a, b) => a + b, 0);

/** One number per person: all the shared payments between the two of you, added up. */
export function SharedGroup({
  expenses = tripExpenses,
  onBack,
  onAdd,
}: {
  expenses?: Expense[];
  onBack?: () => void;
  onAdd?: () => void;
}) {
  const [settled, setSettled] = useState<Partial<Record<Person, number>>>({});
  const [reminded, setReminded] = useState<Person[]>([]);
  const [payTo, setPayTo] = useState<{ person: Person; sum: number }>({ person: 'kim', sum: 0 });
  const [isOpen, setOpen] = useState(false);
  const [isPending, setPending] = useState(false);

  // Above zero they owe me, below zero I owe them.
  const balance = (person: Person) => {
    const sum = expenses.reduce((all, e) => {
      if (e.paidBy === 'me') return all + (e.shares[person] ?? 0);
      return e.paidBy === person ? all - (e.shares.me ?? 0) : all;
    }, settled[person] ?? 0);
    return Math.round(sum * 100) / 100;
  };
  const friends = everyone.filter((p) => p !== 'me');
  const all = friends.reduce((sum, p) => sum + balance(p), 0);

  const pay = () => {
    const { person, sum } = payTo;
    setPending(true);
    setTimeout(() => {
      setSettled((s) => ({ ...s, [person]: (s[person] ?? 0) + sum }));
      setPending(false);
      setOpen(false);
      toast.success(`${usd(sum)} sent to ${people[person].short}`);
    }, 900);
  };

  return (
    <AppScreen tone="tinted">
      <PageHeader
        title="Trip to Porto"
        onBack={onBack ?? (() => {})}
        backLabel="Back to groups"
        actions={
          <AvatarGroup size={32} aria-label="4 people in the group">
            {everyone.map((p) => (
              <Avatar key={p} name={people[p].name} color={people[p].color} />
            ))}
          </AvatarGroup>
        }
      />
      <Section variant="island">
        <BalanceCard
          variant="plain"
          title={all < 0 ? 'You owe' : 'You are owed'}
          value={Math.abs(all)}
          currency="USD"
          caption={`The group spent ${usd(expenses.reduce((sum, e) => sum + total(e), 0))}`}
        />
      </Section>
      <Section variant="island" title="Between you" isFlush>
        <List aria-label="Between you">
          {friends.map((p) => {
            const sum = balance(p);
            const { name, short, color } = people[p];
            return (
              <ListItem
                key={p}
                title={name}
                description={sum > 0 ? `Owes you ${usd(sum)}` : sum < 0 ? `You owe ${usd(-sum)}` : 'All settled'}
                startContent={<Avatar name={name} color={color} size={40} />}
                endContent={
                  sum > 0 ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      aria-label={`Remind ${short}`}
                      isDisabled={reminded.includes(p)}
                      onPress={() => {
                        setReminded((r) => [...r, p]);
                        toast.success(`${short} gets a reminder`);
                      }}
                    >
                      {reminded.includes(p) ? 'Reminded' : 'Remind'}
                    </Button>
                  ) : sum < 0 ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      aria-label={`Pay ${short}`}
                      onPress={() => {
                        setPayTo({ person: p, sum: -sum });
                        setOpen(true);
                      }}
                    >
                      Pay
                    </Button>
                  ) : undefined
                }
              />
            );
          })}
        </List>
      </Section>
      {[...new Set(expenses.map((e) => e.date))].map((date) => (
        <Section key={date} variant="island" title={date} isFlush>
          <List aria-label={date}>
            {expenses
              .filter((e) => e.date === date)
              .map((e) => (
                <ListItem
                  key={e.id}
                  title={e.title}
                  description={`${people[e.paidBy].short} paid ${usd(total(e))}`}
                  startContent={<Avatar name={people[e.paidBy].name} color={people[e.paidBy].color} size={40} />}
                  endContent={
                    e.shares.me ? (
                      <span className="tabular-nums">Yours {usd(e.shares.me)}</span>
                    ) : (
                      <span className="font-regular text-secondary">Not yours</span>
                    )
                  }
                />
              ))}
          </List>
        </Section>
      ))}
      <MainAction>
        <Button size="lg" fullWidth onPress={onAdd}>
          <Plus />
          Add an expense
        </Button>
      </MainAction>
      <ResponsiveDialog
        isOpen={isOpen}
        onOpenChange={setOpen}
        size="sm"
        title={`Pay ${people[payTo.person].short}`}
        footer={
          <>
            <Button variant="secondary" slot="close" isDisabled={isPending}>
              Cancel
            </Button>
            <Button onPress={pay} isPending={isPending}>
              Pay {usd(payTo.sum)}
            </Button>
          </>
        }
      >
        <DescriptionList>
          <DescriptionList.Item label="To">{people[payTo.person].name}</DescriptionList.Item>
          <DescriptionList.Item label="From">Everyday •• 4417</DescriptionList.Item>
          <DescriptionList.Item label="For">Trip to Porto</DescriptionList.Item>
          <DescriptionList.Item label="Total" isEmphasized>
            {usd(payTo.sum, true)}
          </DescriptionList.Item>
        </DescriptionList>
      </ResponsiveDialog>
      <ToastRegion />
    </AppScreen>
  );
}
