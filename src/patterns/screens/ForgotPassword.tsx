import { useState, type FormEvent } from 'react';
import { Button } from '../../components/Button/Button';
import { Link } from '../../components/Link/Link';
import { PhoneField } from '../../components/PhoneField/PhoneField';
import { AppScreen, BackButton, ScreenTitle } from './parts';

/** The number comes from the sign-in screen, so most people only press the button. */
export function ForgotPassword({ onBack, onNext }: { onBack?: () => void; onNext?: () => void }) {
  const [phone, setPhone] = useState('4155550142');
  const [tried, setTried] = useState(false);
  const isWhole = phone.length >= 10;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (isWhole) onNext?.();
  };
  return (
    <AppScreen>
      <div className="-mb-8">
        <BackButton onPress={onBack} />
      </div>
      <ScreenTitle title="Reset the password">We’ll text you a code to make sure it’s you.</ScreenTitle>
      <form noValidate onSubmit={submit} className="flex flex-col gap-24">
        <PhoneField
          label="Phone number"
          size="lg"
          defaultCountry="US"
          value={phone}
          onChange={setPhone}
          isInvalid={tried && !isWhole}
          errorMessage="Enter the whole number, 10 digits."
        />
        <Button type="submit" size="lg" fullWidth>
          Send the code
        </Button>
      </form>
      <p className="m-0 mt-auto text-center text-p2 text-secondary">
        No longer have this number? <Link underline>Contact support</Link>
      </p>
    </AppScreen>
  );
}
