import { useState, type FormEvent } from 'react';
import { Button } from '../../components/Button/Button';
import { Checkbox } from '../../components/Checkbox/Checkbox';
import { AppScreen, BackButton, PasswordField, ScreenTitle } from './parts';

/** One field, not two: the eye button shows what was typed. The old password is `noda2026`. */
export function NewPassword({
  onBack,
  onNext,
}: {
  onBack?: () => void;
  onNext?: (isSignedOutElsewhere: boolean) => void;
}) {
  const [password, setPassword] = useState('');
  const [signOut, setSignOut] = useState(true);
  const [tried, setTried] = useState(false);
  const missing = 8 - password.length;
  const error =
    missing > 0
      ? `Add ${missing} more ${missing === 1 ? 'character' : 'characters'}.`
      : password === 'noda2026'
        ? 'This is the old password. Choose another one.'
        : undefined;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!error) onNext?.(signOut);
  };
  return (
    <AppScreen>
      <div className="-mb-8">
        <BackButton onPress={onBack} />
      </div>
      <ScreenTitle title="Choose a new password" />
      <form noValidate onSubmit={submit} className="flex flex-col gap-24">
        <PasswordField
          label="New password"
          autoComplete="new-password"
          description="At least 8 characters."
          value={password}
          onChange={setPassword}
          isInvalid={tried && !!error}
          errorMessage={error}
        />
        <Checkbox
          isSelected={signOut}
          onChange={setSignOut}
          description="Keep this on if someone else may know the old password."
        >
          Sign out on other devices
        </Checkbox>
        <Button type="submit" size="lg" fullWidth>
          Save the password
        </Button>
      </form>
    </AppScreen>
  );
}
