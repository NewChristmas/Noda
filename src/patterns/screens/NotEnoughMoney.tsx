import { useState } from 'react';
import { PiggyBank, Wallet } from 'lucevias';
import { AmountInput } from '../../components/AmountInput/AmountInput';
import { Button } from '../../components/Button/Button';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { RadioButton, RadioButtonGroup } from '../../components/RadioButton/RadioButton';
import { Section } from '../../components/SectionHeader/SectionHeader';
import { AppScreen, MainAction, people, usd } from './parts';

const inEveryday = 185;
const inSavings = 4500;

/** Not a dead end: it says how much is missing and offers the ways to send the money anyway. */
export function NotEnoughMoney({ onBack }: { onBack?: () => void }) {
  const [amount, setAmount] = useState('250');
  const [way, setWay] = useState('savings');
  const [result, setResult] = useState('');
  const sum = Number(amount);
  const missing = Math.round((sum - inEveryday) * 100) / 100;
  const isShort = missing > 0;
  // Savings can't help with more than they hold.
  const canAdd = missing <= inSavings;
  const isAdding = isShort && way === 'savings' && canAdd;
  const { name, short } = people.maria;

  if (result)
    return (
      <AppScreen tone="tinted">
        <EmptyState
          variant="success"
          size="fullscreen"
          titleLevel={1}
          title={`${result} sent to ${short}`}
          description="It usually arrives within a minute."
          actions={
            <Button autoFocus size="lg" onPress={() => (onBack ? onBack() : setResult(''))}>
              Done
            </Button>
          }
          className="flex-1 px-0!"
        />
      </AppScreen>
    );

  return (
    <AppScreen tone="tinted">
      <PageHeader title={`Send to ${short}`} description={name} onBack={onBack ?? (() => {})} backLabel="Back" />
      <Section variant="island" aria-label="Amount">
        <div className="flex flex-col items-center gap-8">
          <AmountInput
            aria-label="Amount"
            aria-describedby="missing"
            prefix="$"
            maxFontSize={48}
            value={amount}
            onChange={setAmount}
          />
          <p
            id="missing"
            aria-live="polite"
            className={`m-0 text-center text-p2 ${isShort ? 'text-status-danger' : 'text-secondary'}`}
          >
            {isShort ? `${usd(missing)} more than you have in Everyday` : `You have ${usd(inEveryday)} in Everyday`}
          </p>
        </div>
      </Section>
      {isShort && (
        <Section variant="island" title="You can still send it">
          <RadioButtonGroup aria-label="How to send it" value={canAdd ? way : 'part'} onChange={setWay}>
            <RadioButton
              value="savings"
              icon={<PiggyBank aria-hidden />}
              description={canAdd ? `${usd(inSavings - missing)} stays there` : `Only ${usd(inSavings)} there`}
              isDisabled={!canAdd}
            >
              {`Add ${usd(missing)} from Savings`}
            </RadioButton>
            <RadioButton value="part" icon={<Wallet aria-hidden />} description="All you have in Everyday">
              {`Send ${usd(inEveryday)} now`}
            </RadioButton>
          </RadioButtonGroup>
        </Section>
      )}
      <MainAction>
        <Button
          size="lg"
          fullWidth
          isDisabled={!sum}
          onPress={() => setResult(usd(isShort && !isAdding ? inEveryday : sum))}
        >
          {isAdding ? `Add ${usd(missing)} and send` : `Send ${usd(isShort ? inEveryday : sum)}`}
        </Button>
      </MainAction>
    </AppScreen>
  );
}
