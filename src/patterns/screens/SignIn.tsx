import { useState, type FormEvent } from 'react';
import { CaretLeft, UserFocus } from 'lucevias';
import { Alert } from '../../components/Alert/Alert';
import { Button } from '../../components/Button/Button';
import { IconButton } from '../../components/IconButton/IconButton';
import { Link } from '../../components/Link/Link';
import { PhoneField } from '../../components/PhoneField/PhoneField';
import { AppScreen, PasswordField, ScreenTitle, SocialSignIn } from './parts';

/** A failed try never says which of the two was wrong, and keeps what was typed. Try the password `noda2026`. */
export function SignIn({
  onBack,
  onNext,
  onSignUp,
}: {
  onBack?: () => void;
  onNext?: () => void;
  onSignUp?: () => void;
}) {
  const [phone, setPhone] = useState('4155550142');
  const [password, setPassword] = useState('');
  const [failed, setFailed] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (password === 'noda2026') onNext?.();
    else setFailed(true);
  };
  return (
    <AppScreen>
      <IconButton
        variant="ghost"
        icon={<CaretLeft />}
        aria-label="Back"
        onPress={onBack}
        className="-ms-12 -mb-8 self-start"
      />
      <ScreenTitle title="Welcome back" />
      <form noValidate onSubmit={submit} className="flex flex-col gap-16">
        {failed && (
          <Alert
            color="danger"
            title="That didn’t match"
            description="Check the number and the password, then try again."
          />
        )}
        <PhoneField label="Phone number" size="lg" defaultCountry="US" value={phone} onChange={setPhone} />
        <div className="flex flex-col gap-8">
          <PasswordField
            label="Password"
            autoComplete="current-password"
            value={password}
            onChange={(v) => {
              setPassword(v);
              setFailed(false);
            }}
          />
          <Link size="md" className="self-start">
            Forgot the password?
          </Link>
        </div>
        <div className="flex flex-col gap-8 pt-8">
          <Button type="submit" size="lg" fullWidth isDisabled={!phone || !password}>
            Sign in
          </Button>
          <Button size="lg" variant="secondary" fullWidth onPress={onNext}>
            <UserFocus />
            Use Face ID
          </Button>
        </div>
      </form>
      <SocialSignIn action="signIn" />
      <p className="m-0 mt-auto text-center text-p2 text-secondary">
        New here?{' '}
        <Link underline onPress={onSignUp}>
          Create an account
        </Link>
      </p>
    </AppScreen>
  );
}
