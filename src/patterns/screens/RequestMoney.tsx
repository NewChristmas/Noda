import { useState } from 'react';
import { Copy } from 'lucevias';
import { AmountInput } from '../../components/AmountInput/AmountInput';
import { Button } from '../../components/Button/Button';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { ListBoxItem } from '../../components/ListBox/ListBox';
import { NumberPad } from '../../components/NumberPad/NumberPad';
import { Select } from '../../components/Select/Select';
import { TextField } from '../../components/TextField/TextField';
import { toast, ToastRegion } from '../../components/Toast/Toast';
import { AppScreen, BackButton, people, ScreenTitle, usd, type Person } from './parts';

const friends = ['maria', 'leo', 'kim'] as const;
const link = 'https://example.com/pay/7k2q';

/** One screen, no steps: who, how much, what for. The keypad is always there, so the button never hides under a keyboard. */
export function RequestMoney({ onBack }: { onBack?: () => void }) {
  const [from, setFrom] = useState<Person>('maria');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [isSent, setSent] = useState(false);
  const sum = Number(amount);
  const { short } = people[from];

  if (isSent)
    return (
      <AppScreen>
        <EmptyState
          variant="success"
          size="fullscreen"
          titleLevel={1}
          title={`You asked ${short} for ${usd(sum)}`}
          description={`${short} can pay in one tap. No reply? Send the link, it works for 7 days.`}
          actions={
            <>
              <Button
                autoFocus
                size="lg"
                onPress={() => {
                  setSent(false);
                  setAmount('');
                  setNote('');
                  onBack?.();
                }}
              >
                Done
              </Button>
              <Button
                size="lg"
                variant="secondary"
                onPress={() =>
                  navigator.clipboard.writeText(link).then(
                    () => toast.success('Link copied'),
                    () => toast.danger('Couldn’t copy the link. Try again.'),
                  )
                }
              >
                <Copy />
                Copy the link
              </Button>
            </>
          }
          className="flex-1 px-0!"
        />
        <ToastRegion />
      </AppScreen>
    );

  return (
    <AppScreen>
      <div className="-mb-8">
        <BackButton onPress={onBack} />
      </div>
      <ScreenTitle title="Request money" />
      <div className="flex flex-col gap-16">
        <Select label="From" size="lg" value={from} onChange={(key) => setFrom(key as Person)}>
          {friends.map((p) => (
            <ListBoxItem key={p} id={p}>
              {people[p].name}
            </ListBoxItem>
          ))}
        </Select>
        <TextField label="What for" isOptional size="lg" maxLength={60} value={note} onChange={setNote} />
      </div>
      <div className="flex flex-1 flex-col justify-center">
        <AmountInput
          aria-label="Amount"
          prefix="$"
          inputMode="none"
          maxFontSize={56}
          value={amount}
          onChange={setAmount}
        />
      </div>
      <NumberPad value={amount} onChange={setAmount} maxIntegerDigits={5} />
      <Button size="lg" fullWidth isDisabled={!sum} onPress={() => setSent(true)}>
        {sum ? `Request ${usd(sum)}` : 'Request'}
      </Button>
    </AppScreen>
  );
}
