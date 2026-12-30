import { useState } from 'react';
import { Basket, Bus, ForkKnife, GameController, Handbag, House } from 'lucevias';
import { BalanceCard } from '../../components/BalanceCard/BalanceCard';
import { Button } from '../../components/Button/Button';
import { DistributionBar } from '../../components/DistributionBar/DistributionBar';
import { List, ListItem } from '../../components/ListItem/ListItem';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { ProgressCircle } from '../../components/Progress/Progress';
import { ResponsiveDialog } from '../../components/ResponsiveDialog/ResponsiveDialog';
import { Section } from '../../components/SectionHeader/SectionHeader';
import { Slider } from '../../components/Slider/Slider';
import { AppScreen, usd } from './parts';

const start = [
  { id: 'home', name: 'Home', icon: <House />, spent: 940, limit: 1000 },
  { id: 'groceries', name: 'Groceries', icon: <Basket />, spent: 312, limit: 500 },
  { id: 'cafes', name: 'Eating out', icon: <ForkKnife />, spent: 224, limit: 200 },
  { id: 'shopping', name: 'Shopping', icon: <Handbag />, spent: 131, limit: 250 },
  { id: 'transport', name: 'Transport', icon: <Bus />, spent: 68, limit: 120 },
  { id: 'fun', name: 'Fun', icon: <GameController />, spent: 45, limit: 130 },
];
const daysLeft = 12;
const total = (values: number[]) => values.reduce((a, b) => a + b, 0);

const rest = (spent: number, limit: number) =>
  spent > limit ? `${usd(spent - limit)} over` : `${usd(limit - spent)} left`;

/** What is left comes first and what is spent second: the question here is “can I buy it?”. */
export function Budgets({ onBack }: { onBack?: () => void }) {
  const [budgets, setBudgets] = useState(start);
  const [isOpen, setOpen] = useState(false);
  // Stays set while the dialog closes, so its text does not vanish before it does.
  const [edited, setEdited] = useState(start[0]);
  const limit = total(budgets.map((b) => b.limit));
  const left = limit - total(budgets.map((b) => b.spent));

  const save = () => {
    setBudgets((all) => all.map((b) => (b.id === edited.id ? { ...b, limit: edited.limit } : b)));
    setOpen(false);
  };

  return (
    <AppScreen tone="tinted">
      <PageHeader title="Budgets" onBack={onBack ?? (() => {})} backLabel="Back to home" />
      <Section variant="island">
        <BalanceCard
          variant="plain"
          title={left < 0 ? 'Over the plan for December' : 'Left for December'}
          value={Math.abs(left)}
          currency="USD"
          caption={left < 0 ? 'Raise a limit or slow down' : `About ${usd(Math.floor(left / daysLeft))} a day`}
        >
          <DistributionBar
            aria-label="Spent by category"
            legend="inline"
            data={budgets.map((b) => ({ name: b.name, value: b.spent }))}
            maxValue={limit}
          />
        </BalanceCard>
      </Section>
      <Section variant="island" title="Categories" isFlush>
        <List aria-label="Categories">
          {budgets.map((b) => {
            const share = (b.spent / b.limit) * 100;
            return (
              <ListItem
                key={b.id}
                title={b.name}
                description={`${usd(b.spent)} of ${usd(b.limit)}`}
                startContent={
                  <ProgressCircle
                    aria-label={`${b.name}, spent`}
                    value={Math.min(share, 100)}
                    color={share > 100 ? 'danger' : share >= 90 ? 'warning' : 'default'}
                    icon={b.icon}
                  />
                }
                endContent={
                  <span className={share > 100 ? 'text-status-danger' : undefined}>{rest(b.spent, b.limit)}</span>
                }
                onPress={() => {
                  setEdited(b);
                  setOpen(true);
                }}
              />
            );
          })}
        </List>
      </Section>
      <ResponsiveDialog
        isOpen={isOpen}
        onOpenChange={setOpen}
        size="sm"
        title={edited.name}
        description={`${usd(edited.spent)} spent in December`}
        footer={
          <>
            <Button variant="secondary" slot="close">
              Cancel
            </Button>
            <Button onPress={save}>Save</Button>
          </>
        }
      >
        <div className="flex flex-col gap-16">
          <Slider
            label="Limit for a month"
            value={edited.limit}
            onChange={(value) => setEdited((b) => ({ ...b, limit: value as number }))}
            minValue={50}
            maxValue={edited.id === 'home' ? 2000 : 1000}
            step={10}
            formatOptions={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
          >
            <Slider.Output />
          </Slider>
          <p aria-live="polite" className="m-0 text-p2 text-secondary">
            With this limit: {rest(edited.spent, edited.limit)}.
          </p>
        </div>
      </ResponsiveDialog>
    </AppScreen>
  );
}
