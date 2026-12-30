import { useState } from 'react';
import { Receipt } from 'lucevias';
import { AmountInput } from '../../components/AmountInput/AmountInput';
import { Avatar } from '../../components/Avatar/Avatar';
import { Button } from '../../components/Button/Button';
import { ListBoxItem } from '../../components/ListBox/ListBox';
import { NumberField } from '../../components/NumberField/NumberField';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { Section } from '../../components/SectionHeader/SectionHeader';
import { SegmentedControl, SegmentedControlItem } from '../../components/SegmentedControl/SegmentedControl';
import { Select } from '../../components/Select/Select';
import { TextField } from '../../components/TextField/TextField';
import { AppScreen, CheckRow, everyone, MainAction, people, shareOut, usd, type Expense, type Person } from './parts';

/** Equal shares are ready at once, because that is what people pick most often. Exact amounts show what is left to split. */
export function NewExpense({
  onBack,
  onReceipt,
  onDone,
}: {
  onBack?: () => void;
  onReceipt?: () => void;
  onDone?: (expense: Expense) => void;
}) {
  const [amount, setAmount] = useState('');
  const [title, setTitle] = useState('');
  const [paidBy, setPaidBy] = useState<Person>('me');
  const [mode, setMode] = useState('equal');
  const [among, setAmong] = useState(everyone);
  const [exact, setExact] = useState<Partial<Record<Person, number>>>({});
  const sum = Number(amount);

  const parts = shareOut(
    sum,
    everyone.map((p) => (among.includes(p) ? 1 : 0)),
  );
  const share = (p: Person) => (mode === 'equal' ? parts[everyone.indexOf(p)] : (exact[p] ?? 0));
  const left = Math.round((sum - everyone.reduce((all, p) => all + share(p), 0)) * 100) / 100;
  const isReady = sum > 0 && left === 0 && title.trim() !== '';

  const status = !sum
    ? 'Enter the amount first.'
    : mode === 'equal' && !among.length
      ? 'Choose at least one person.'
      : left > 0
        ? `${usd(left)} left to split.`
        : left < 0
          ? `${usd(-left)} more than the expense.`
          : mode === 'equal' && among.length > 1
            ? `Split between ${among.length} people.`
            : 'Everything is split.';

  const add = () => {
    const shares = Object.fromEntries(everyone.filter((p) => share(p) > 0).map((p) => [p, share(p)]));
    onDone?.({ id: title + amount, title: title.trim(), date: 'Today', paidBy, shares });
  };

  return (
    <AppScreen tone="tinted">
      <PageHeader
        title="New expense"
        onBack={onBack ?? (() => {})}
        backLabel="Back to Trip to Porto"
        actions={
          <Button size="sm" variant="secondary" onPress={onReceipt}>
            <Receipt />
            By receipt
          </Button>
        }
      />
      <Section variant="island" aria-label="Expense">
        <div className="flex flex-col gap-16">
          <AmountInput aria-label="Amount" prefix="$" maxFontSize={48} value={amount} onChange={setAmount} />
          <TextField label="What for" size="lg" placeholder="Lunch, tickets, taxi" value={title} onChange={setTitle} />
          <Select label="Who paid" size="lg" value={paidBy} onChange={(key) => setPaidBy(key as Person)}>
            {everyone.map((p) => (
              <ListBoxItem key={p} id={p}>
                {p === 'me' ? 'You' : people[p].name}
              </ListBoxItem>
            ))}
          </Select>
        </div>
      </Section>
      <Section variant="island" title="Split" isFlush>
        <div className="px-16 pt-4 pb-8">
          <SegmentedControl aria-label="How to split" value={mode} onChange={setMode}>
            <SegmentedControlItem value="equal">Equally</SegmentedControlItem>
            <SegmentedControlItem value="exact">Exact amounts</SegmentedControlItem>
          </SegmentedControl>
        </div>
        <ul aria-label="People" className="m-0 list-none p-0">
          {everyone.map((p) =>
            mode === 'equal' ? (
              <CheckRow
                key={p}
                title={p === 'me' ? 'You' : people[p].name}
                isSelected={among.includes(p)}
                onChange={(on) => setAmong(everyone.filter((q) => (q === p ? on : among.includes(q))))}
                endContent={usd(share(p), true)}
              />
            ) : (
              <li key={p} className="flex min-h-56 items-center gap-16 px-16 py-8">
                <Avatar aria-hidden name={people[p].name} color={people[p].color} size={40} />
                <span aria-hidden className="min-w-0 flex-1 truncate text-p1">
                  {p === 'me' ? 'You' : people[p].name}
                </span>
                <NumberField
                  aria-label={p === 'me' ? 'Your share' : `Share of ${people[p].name}`}
                  hideStepper
                  minValue={0}
                  placeholder="$0.00"
                  formatOptions={{ style: 'currency', currency: 'USD' }}
                  value={exact[p] ?? Number.NaN}
                  onChange={(value) => setExact((all) => ({ ...all, [p]: value || 0 }))}
                  className="w-104"
                />
              </li>
            ),
          )}
        </ul>
        <p
          aria-live="polite"
          className={`m-0 px-16 pt-8 pb-8 text-p2 ${left < 0 ? 'text-status-danger' : 'text-secondary'}`}
        >
          {status}
        </p>
      </Section>
      <MainAction>
        <Button size="lg" fullWidth isDisabled={!isReady} onPress={add}>
          Add expense
        </Button>
      </MainAction>
    </AppScreen>
  );
}
