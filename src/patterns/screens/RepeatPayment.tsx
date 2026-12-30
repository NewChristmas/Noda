import { useState } from 'react';
import { getLocalTimeZone, today as todayIn, type CalendarDate } from '@internationalized/date';
import { AmountInput } from '../../components/AmountInput/AmountInput';
import { Button } from '../../components/Button/Button';
import { DatePicker } from '../../components/DatePicker/DatePicker';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { ListBoxItem } from '../../components/ListBox/ListBox';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { Section } from '../../components/SectionHeader/SectionHeader';
import { SegmentedControl, SegmentedControlItem } from '../../components/SegmentedControl/SegmentedControl';
import { Select } from '../../components/Select/Select';
import { Timeline, TimelineItem } from '../../components/Timeline/Timeline';
import { AppScreen, MainAction, people, usd } from './parts';

const steps = { weeks: 'Every week', months: 'Every month', years: 'Every year' };
type Step = keyof typeof steps;

const words = (date: CalendarDate, hasYear?: boolean) =>
  new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: hasYear ? 'numeric' : undefined,
    timeZone: 'UTC',
  }).format(date.toDate('UTC'));

/** The next dates are written out, so nobody has to guess what “every month from the 31st” means. */
export function RepeatPayment({
  onBack,
  today = todayIn(getLocalTimeZone()),
}: {
  onBack?: () => void;
  today?: CalendarDate;
}) {
  const [amount, setAmount] = useState('850');
  const [to, setTo] = useState<'maria' | 'leo' | 'kim'>('maria');
  const [step, setStep] = useState<Step>('months');
  const [first, setFirst] = useState<CalendarDate | null>(() => today.add({ months: 1 }).set({ day: 1 }));
  const [isDone, setDone] = useState(false);
  const isLate = !!first && first.compare(today) < 0;
  const name = people[to].name;

  if (isDone && first)
    return (
      <AppScreen tone="tinted">
        <EmptyState
          variant="success"
          size="fullscreen"
          titleLevel={1}
          title="It will pay itself"
          description={`${usd(Number(amount))} to ${name}, ${steps[step].toLowerCase()}. The first payment is on ${words(first)}, and we’ll remind you a day before.`}
          actions={
            <Button autoFocus size="lg" onPress={() => (onBack ? onBack() : setDone(false))}>
              Done
            </Button>
          }
          className="flex-1 px-0!"
        />
      </AppScreen>
    );

  return (
    <AppScreen tone="tinted">
      <PageHeader title="Repeat payment" onBack={onBack ?? (() => {})} backLabel="Back to payments" />
      <Section variant="island" aria-label="Payment">
        <div className="flex flex-col gap-16">
          <AmountInput aria-label="Amount" prefix="$" maxFontSize={48} value={amount} onChange={setAmount} />
          <Select label="To" size="lg" value={to} onChange={(key) => setTo(key as typeof to)}>
            <ListBoxItem id="maria">{people.maria.name}</ListBoxItem>
            <ListBoxItem id="leo">{people.leo.name}</ListBoxItem>
            <ListBoxItem id="kim">{people.kim.name}</ListBoxItem>
          </Select>
        </div>
      </Section>
      <Section variant="island" title="How often">
        <div className="flex flex-col gap-16">
          <SegmentedControl aria-label="How often" value={step} onChange={(value) => setStep(value as Step)}>
            <SegmentedControlItem value="weeks">Week</SegmentedControlItem>
            <SegmentedControlItem value="months">Month</SegmentedControlItem>
            <SegmentedControlItem value="years">Year</SegmentedControlItem>
          </SegmentedControl>
          <DatePicker
            label="First payment"
            size="lg"
            value={first}
            onChange={setFirst}
            minValue={today}
            today={today}
            isInvalid={isLate}
            errorMessage="Choose today or a later day."
          />
        </div>
      </Section>
      {first && !isLate && (
        <Section variant="island" title="Next payments">
          <Timeline aria-label="Next payments">
            {[0, 1, 2].map((n) => {
              const date = first.add({ [step]: n });
              return (
                <TimelineItem
                  key={n}
                  color={n ? 'default' : 'current'}
                  title={words(date, step === 'years')}
                  time={usd(Number(amount))}
                  dateTime={date.toString()}
                />
              );
            })}
          </Timeline>
        </Section>
      )}
      <MainAction>
        <Button size="lg" fullWidth isDisabled={!Number(amount) || !first || isLate} onPress={() => setDone(true)}>
          Set up
        </Button>
      </MainAction>
    </AppScreen>
  );
}
