import { useState } from 'react';
import { AirplaneTilt, Bicycle, Check, Laptop, Plus, Umbrella } from 'lucevias';
import { AmountInput } from '../../components/AmountInput/AmountInput';
import { BalanceCard } from '../../components/BalanceCard/BalanceCard';
import { Button } from '../../components/Button/Button';
import { Chip } from '../../components/Chip/Chip';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { ProgressCircle } from '../../components/Progress/Progress';
import { ResponsiveDialog } from '../../components/ResponsiveDialog/ResponsiveDialog';
import { Section } from '../../components/SectionHeader/SectionHeader';
import { toast, ToastRegion } from '../../components/Toast/Toast';
import { AppScreen, usd } from './parts';

const start = [
  { id: 'trip', name: 'Trip to Japan', icon: <AirplaneTilt />, saved: 2400, target: 4000, monthly: 200 },
  { id: 'safety', name: 'Rainy day', icon: <Umbrella />, saved: 4500, target: 6000, monthly: 250 },
  { id: 'laptop', name: 'New laptop', icon: <Laptop />, saved: 650, target: 1800, monthly: 115 },
  { id: 'bike', name: 'Bicycle', icon: <Bicycle />, saved: 900, target: 900, monthly: 0 },
];
const inAccount = 1240;

/** The plan in words says more than a percent: how many months are left at this pace. */
const plan = (g: (typeof start)[number]) => {
  if (g.saved >= g.target) return 'Ready to spend';
  const months = Math.ceil((g.target - g.saved) / g.monthly);
  return `${months} ${months === 1 ? 'month' : 'months'} to go`;
};

export function Goals({ onBack }: { onBack?: () => void }) {
  const [goals, setGoals] = useState(start);
  const [isOpen, setOpen] = useState(false);
  const [goalId, setGoalId] = useState(start[0].id);
  const [amount, setAmount] = useState('');
  const goal = goals.find((g) => g.id === goalId) ?? goals[0];
  const sum = Number(amount);
  const isTooMuch = sum > inAccount;

  const put = (id: string, value: number) =>
    setGoals((all) => all.map((g) => (g.id === id ? { ...g, saved: g.saved + value } : g)));
  const add = () => {
    put(goal.id, sum);
    setOpen(false);
    toast.success(`${usd(sum)} added to ${goal.name}`, {
      action: { label: 'Undo', onPress: () => put(goal.id, -sum) },
    });
  };

  return (
    <AppScreen tone="tinted">
      <PageHeader
        title="Goals"
        onBack={onBack ?? (() => {})}
        backLabel="Back to home"
        actions={
          <Button size="sm" variant="secondary">
            <Plus />
            New goal
          </Button>
        }
      />
      <Section variant="island">
        <BalanceCard
          variant="plain"
          title="Saved for all goals"
          value={goals.reduce((all, g) => all + g.saved, 0)}
          currency="USD"
          caption={`${usd(goals.reduce((all, g) => all + g.monthly, 0))} more every month`}
          chartData={[5200, 5650, 6100, 6300, 6900, 7400, 7900, 8450]}
        />
      </Section>
      <div className="grid grid-cols-2 gap-16">
        {goals.map((g) => {
          const isDone = g.saved >= g.target;
          return (
            <Section key={g.id} variant="island" aria-label={g.name} className="*:h-full">
              <div className="flex h-full flex-col items-center gap-16 text-center">
                <ProgressCircle
                  aria-label={`${g.name}, saved`}
                  size="lg"
                  value={Math.min((g.saved / g.target) * 100, 100)}
                  color={isDone ? 'success' : 'default'}
                  icon={isDone ? <Check /> : g.icon}
                />
                <div className="flex flex-1 flex-col gap-4">
                  <h2 className="m-0 text-p1 font-medium">{g.name}</h2>
                  <p className="m-0 text-p2 text-secondary">
                    {isDone ? usd(g.saved) : `${usd(g.saved)} of ${usd(g.target)}`}
                  </p>
                  <p className="m-0 text-p2 text-secondary">{plan(g)}</p>
                </div>
                {isDone ? (
                  <Button fullWidth variant="secondary" aria-label={`Spend ${g.name}`}>
                    Spend
                  </Button>
                ) : (
                  <Button
                    fullWidth
                    variant="secondary"
                    aria-label={`Add money to ${g.name}`}
                    onPress={() => {
                      setGoalId(g.id);
                      setAmount('');
                      setOpen(true);
                    }}
                  >
                    Add
                  </Button>
                )}
              </div>
            </Section>
          );
        })}
      </div>
      <ResponsiveDialog
        isOpen={isOpen}
        onOpenChange={setOpen}
        size="sm"
        title={goal.name}
        description={`${usd(Math.max(goal.target - goal.saved, 0))} to go`}
        footer={
          <>
            <Button variant="secondary" slot="close">
              Cancel
            </Button>
            <Button onPress={add} isDisabled={!sum || isTooMuch}>
              {sum && !isTooMuch ? `Add ${usd(sum)}` : 'Add money'}
            </Button>
          </>
        }
      >
        <div className="flex flex-col items-center gap-16">
          <AmountInput
            aria-label="Amount"
            aria-describedby="goal-balance"
            autoFocus
            prefix="$"
            maxFontSize={48}
            value={amount}
            onChange={setAmount}
          />
          <div role="group" aria-label="Add quickly" className="flex flex-wrap justify-center gap-8">
            {[50, 100, 200].map((n) => (
              <Chip key={n} onPress={() => setAmount(String(sum + n))}>
                +{usd(n)}
              </Chip>
            ))}
          </div>
          <p
            id="goal-balance"
            aria-live="polite"
            className={`m-0 text-p2 ${isTooMuch ? 'text-status-danger' : 'text-secondary'}`}
          >
            {isTooMuch ? `Only ${usd(inAccount)} in Everyday` : `From Everyday, ${usd(inAccount)}`}
          </p>
        </div>
      </ResponsiveDialog>
      <ToastRegion />
    </AppScreen>
  );
}
