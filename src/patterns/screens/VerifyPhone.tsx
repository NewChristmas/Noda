import { useEffect, useState } from 'react';
import { InputOtp } from '../../components/InputOtp/InputOtp';
import { Link } from '../../components/Link/Link';
import { AppScreen, BackButton, ScreenTitle, SignUpProgress } from './parts';

/** The last digit sends the code, so there is no button. The right code is 123456. */
export function VerifyPhone({
  purpose = 'signUp',
  onBack,
  onNext,
}: {
  /** `reset` for a forgotten password: it never says whether the number has an account. */
  purpose?: 'signUp' | 'reset';
  onBack?: () => void;
  onNext?: () => void;
}) {
  const [code, setCode] = useState('');
  const [wrong, setWrong] = useState(false);
  const [left, setLeft] = useState(30);
  useEffect(() => {
    if (!left) return;
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);
  return (
    <AppScreen>
      {purpose === 'signUp' ? (
        <SignUpProgress step={1} onBack={onBack} />
      ) : (
        <div className="-mb-8">
          <BackButton onPress={onBack} />
        </div>
      )}
      <ScreenTitle title="Enter the code">
        {purpose === 'signUp'
          ? 'We sent it to +1 (415) •••-0142.'
          : 'If +1 (415) •••-0142 has an account, the code is on its way.'}{' '}
        <Link underline onPress={onBack}>
          Change
        </Link>
      </ScreenTitle>
      <InputOtp
        aria-label="Code from the message"
        size="lg"
        value={code}
        onChange={(v) => {
          setCode(v);
          setWrong(false);
        }}
        onComplete={(v) => (v === '123456' ? onNext?.() : setWrong(true))}
        isInvalid={wrong}
        errorMessage="Wrong code. Check the message and try again."
      />
      {left ? (
        <p className="m-0 text-p2 text-secondary">
          Send a new code in <span className="tabular-nums">0:{String(left).padStart(2, '0')}</span>
        </p>
      ) : (
        <Link
          size="md"
          className="self-start"
          onPress={() => {
            setLeft(30);
            setCode('');
            setWrong(false);
          }}
        >
          Send a new code
        </Link>
      )}
    </AppScreen>
  );
}
