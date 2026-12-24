import { useState, type FormEvent } from 'react';
import { Button } from '../../components/Button/Button';
import { Checkbox } from '../../components/Checkbox/Checkbox';
import { Link } from '../../components/Link/Link';
import { PhoneField } from '../../components/PhoneField/PhoneField';
import { TextField } from '../../components/TextField/TextField';
import { AppScreen, PasswordField, ScreenTitle, SignUpProgress, SocialSignIn } from './parts';

/** Errors appear after the first try, and each one leaves as soon as its field is right. */
export function SignUp({ onBack, onNext }: { onBack?: () => void; onNext?: () => void }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [tried, setTried] = useState(false);

  const errors = {
    name: name.trim() ? undefined : 'Enter your name as in your passport.',
    phone: phone.length >= 10 ? undefined : 'Enter the whole number, 10 digits.',
    password: password.length >= 8 ? undefined : `Add ${8 - password.length} more characters.`,
    agreed: agreed ? undefined : 'We need your consent to open an account.',
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!Object.values(errors).some(Boolean)) onNext?.();
  };

  return (
    <AppScreen>
      <SignUpProgress step={0} onBack={onBack} />
      <ScreenTitle title="Create your account">It takes about two minutes.</ScreenTitle>
      <form noValidate onSubmit={submit} className="flex flex-col gap-24">
        <div className="flex flex-col gap-16">
          <TextField
            label="Full name"
            size="lg"
            autoComplete="name"
            value={name}
            onChange={setName}
            isInvalid={tried && !!errors.name}
            errorMessage={errors.name}
          />
          <PhoneField
            label="Phone number"
            size="lg"
            defaultCountry="US"
            value={phone}
            onChange={setPhone}
            isInvalid={tried && !!errors.phone}
            errorMessage={errors.phone}
          />
          <PasswordField
            label="Password"
            autoComplete="new-password"
            description="At least 8 characters."
            value={password}
            onChange={setPassword}
            isInvalid={tried && !!errors.password}
            errorMessage={errors.password}
          />
        </div>
        <Checkbox
          isSelected={agreed}
          onChange={setAgreed}
          isInvalid={tried && !!errors.agreed}
          errorMessage={errors.agreed}
        >
          I agree to the terms and the privacy policy
        </Checkbox>
        <Button type="submit" size="lg" fullWidth>
          Continue
        </Button>
      </form>
      <SocialSignIn action="signUp" />
      <p className="m-0 mt-auto text-center text-p2 text-secondary">
        Read the <Link underline>terms</Link> and the <Link underline>privacy policy</Link>.
      </p>
    </AppScreen>
  );
}
