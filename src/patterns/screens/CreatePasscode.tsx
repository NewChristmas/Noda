import { useRef, useState } from 'react';
import { Passcode } from '../../components/Passcode/Passcode';
import { AppScreen, SignUpProgress } from './parts';

/** 1111 and 1234 are the first codes a thief tries. */
const isWeak = (code: string) => /^(\d)\1+$/.test(code) || '0123456789 9876543210'.includes(code);

/** Asks twice: a typo here would lock the person out. A code that is easy to guess is refused at once. */
export function CreatePasscode({ onBack, onNext }: { onBack?: () => void; onNext?: () => void }) {
  const [first, setFirst] = useState<string>();
  const [error, setError] = useState<string>();
  const [isShaking, setShaking] = useState(false);
  const shake = useRef<ReturnType<typeof setTimeout>>(undefined);
  // The keypad shakes and clears itself; the message stays until the next good code.
  const refuse = (message: string, then?: () => void) => {
    setError(message);
    setShaking(true);
    clearTimeout(shake.current);
    shake.current = setTimeout(() => {
      setShaking(false);
      then?.();
    }, 600);
  };
  const check = (code: string) => {
    if (first === undefined) {
      if (isWeak(code)) return refuse('Too easy to guess. Try another one.');
      setError(undefined);
      return setFirst(code);
    }
    if (code === first) return onNext?.();
    refuse('The codes don’t match. Start again.', () => setFirst(undefined));
  };
  return (
    <AppScreen>
      <SignUpProgress step={2} onBack={first === undefined ? onBack : () => setFirst(undefined)} />
      <div className="flex flex-1 items-center justify-center">
        <Passcode
          // A new keypad for the second try, so its dots start empty.
          key={first === undefined ? 'create' : 'repeat'}
          title={first === undefined ? 'Create a passcode' : 'Repeat the passcode'}
          state={isShaking ? 'error' : 'default'}
          message={error ?? (first === undefined ? 'You will use it to sign in and to pay.' : 'Just to be sure.')}
          onComplete={check}
        />
      </div>
    </AppScreen>
  );
}
