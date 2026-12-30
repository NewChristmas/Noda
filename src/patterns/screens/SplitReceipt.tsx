import { useState } from 'react';
import { Avatar, AvatarGroup } from '../../components/Avatar/Avatar';
import { Button } from '../../components/Button/Button';
import { DescriptionList } from '../../components/DescriptionList/DescriptionList';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { Section } from '../../components/SectionHeader/SectionHeader';
import { SegmentedControl, SegmentedControlItem } from '../../components/SegmentedControl/SegmentedControl';
import { AppScreen, CheckRow, everyone, MainAction, people, shareOut, usd, type Expense, type Person } from './parts';

const items = [
  { id: 'fish', name: 'Grilled fish', price: 24 },
  { id: 'pasta', name: 'Seafood pasta', price: 19.5 },
  { id: 'soup', name: 'Tomato soup', price: 9 },
  { id: 'salad', name: 'Green salad', price: 11 },
  { id: 'bread', name: 'Bread and olives', price: 6.5 },
  { id: 'lemonade', name: 'Lemonade, a jug', price: 12 },
];
const extra = 14.76;
const start: Record<string, Person[]> = { fish: ['me'], pasta: ['maria'], lemonade: ['me', 'maria', 'leo', 'kim'] };

/** Choose a person, tick what they had. A shared dish divides by itself, and tax and tip follow what each one ate. */
export function SplitReceipt({ onBack, onDone }: { onBack?: () => void; onDone?: (expense: Expense) => void }) {
  const [person, setPerson] = useState<Person>('me');
  const [had, setHad] = useState(start);
  const who = (id: string) => had[id] ?? [];
  const toggle = (id: string, on: boolean) =>
    setHad((all) => ({ ...all, [id]: everyone.filter((p) => (p === person ? on : who(id).includes(p))) }));

  const dishes = everyone.map(() => 0);
  for (const item of items)
    shareOut(
      item.price,
      everyone.map((p) => (who(item.id).includes(p) ? 1 : 0)),
    ).forEach((part, i) => {
      dishes[i] += part;
    });
  const free = items.filter((item) => !who(item.id).length);
  // Tax and tip belong to the whole receipt: until every dish has an owner, a part of them has none either.
  const freeSum = free.reduce((all, item) => all + item.price, 0);
  const extras = shareOut(extra, [...dishes, freeSum]);
  const totals = everyone.map((_, i) => Math.round((dishes[i] + extras[i]) * 100) / 100);

  const done = () =>
    onDone?.({
      id: 'receipt',
      title: 'Harbor Kitchen',
      date: 'Today',
      paidBy: 'me',
      shares: Object.fromEntries(everyone.map((p, i) => [p, totals[i]]).filter(([, sum]) => sum)),
    });

  return (
    <AppScreen tone="tinted">
      <PageHeader
        title="Harbor Kitchen"
        description={`Receipt for ${usd(items.reduce((all, item) => all + item.price, extra))}`}
        onBack={onBack ?? (() => {})}
        backLabel="Back to the expense"
      />
      <Section variant="island" title="Who had what" isFlush>
        <div className="px-16 pt-4 pb-8">
          <SegmentedControl aria-label="Person" value={person} onChange={(value) => setPerson(value as Person)}>
            {everyone.map((p) => (
              <SegmentedControlItem key={p} value={p}>
                {people[p].short}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
        </div>
        <ul aria-label={`Dishes, ${people[person].short}`} className="m-0 list-none p-0">
          {items.map((item) => {
            const shared = who(item.id).length;
            return (
              <CheckRow
                key={item.id}
                title={item.name}
                description={
                  shared > 1
                    ? `${usd(item.price, true)}, for ${shared}`
                    : `${usd(item.price, true)}${shared ? '' : ', nobody yet'}`
                }
                isSelected={who(item.id).includes(person)}
                onChange={(on) => toggle(item.id, on)}
                endContent={
                  shared > 0 && (
                    <AvatarGroup size={24}>
                      {who(item.id).map((p) => (
                        <Avatar key={p} name={people[p].name} color={people[p].color} />
                      ))}
                    </AvatarGroup>
                  )
                }
              />
            );
          })}
        </ul>
      </Section>
      <Section variant="island" title="To pay" description={`With ${usd(extra)} of tax and tip.`}>
        <DescriptionList>
          {everyone.map((p, i) => (
            <DescriptionList.Item key={p} label={p === 'me' ? 'You' : people[p].name}>
              {usd(totals[i], true)}
            </DescriptionList.Item>
          ))}
          {free.length > 0 && (
            <DescriptionList.Item label="Nobody yet" isEmphasized>
              {usd(freeSum + extras[everyone.length], true)}
            </DescriptionList.Item>
          )}
        </DescriptionList>
      </Section>
      <MainAction>
        <Button size="lg" fullWidth isDisabled={free.length > 0} onPress={done}>
          {free.length ? `${free.length} ${free.length === 1 ? 'dish' : 'dishes'} left` : 'Add to the trip'}
        </Button>
      </MainAction>
    </AppScreen>
  );
}
