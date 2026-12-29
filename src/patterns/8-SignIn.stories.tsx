import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../components/Button/Button';
import { EmptyState } from '../components/EmptyState/EmptyState';
import { CreatePasscode } from './screens/CreatePasscode';
import { FaceId } from './screens/FaceId';
import { ForgotPassword } from './screens/ForgotPassword';
import { NewPassword } from './screens/NewPassword';
import { AppScreen } from './screens/parts';
import { PasswordChanged } from './screens/PasswordChanged';
import { SignIn } from './screens/SignIn';
import { SignUp } from './screens/SignUp';
import { VerifyPhone } from './screens/VerifyPhone';
import { Welcome } from './screens/Welcome';

const meta = {
  title: 'Patterns/8 Sign-up and sign-in',
  parameters: {
    layout: 'fullscreen',
    docs: {
      story: { inline: false, iframeHeight: 780 },
      description: {
        component:
          'From the first launch to an open account. One question per screen, “Back” everywhere, and the person always sees how many steps are left.',
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const note = (story: string) => ({ docs: { description: { story } } });

function Flow() {
  const [step, setStep] = useState(0);
  const [signedOutElsewhere, setSignedOutElsewhere] = useState(true);
  const go = (to: number) => () => setStep(to);
  return [
    <Welcome key="welcome" onSignUp={go(1)} onSignIn={go(5)} />,
    <SignUp key="sign-up" onBack={go(0)} onNext={go(2)} />,
    <VerifyPhone key="phone" onBack={go(1)} onNext={go(3)} />,
    <CreatePasscode key="passcode" onBack={go(2)} onNext={go(4)} />,
    <FaceId key="face" onBack={go(3)} onNext={go(6)} />,
    <SignIn key="sign-in" onBack={go(0)} onNext={go(6)} onSignUp={go(1)} onForgot={go(7)} />,
    <AppScreen key="done">
      <EmptyState
        variant="success"
        size="fullscreen"
        titleLevel={1}
        title="You’re in"
        description="Your account is open."
        actions={
          <Button size="lg" onPress={go(0)}>
            Start again
          </Button>
        }
      />
    </AppScreen>,
    <ForgotPassword key="forgot" onBack={go(5)} onNext={go(8)} />,
    <VerifyPhone key="reset-code" purpose="reset" onBack={go(7)} onNext={go(9)} />,
    <NewPassword
      key="new-password"
      onBack={go(7)}
      onNext={(isSignedOut) => {
        setSignedOutElsewhere(isSignedOut);
        setStep(10);
      }}
    />,
    <PasswordChanged key="changed" isSignedOutElsewhere={signedOutElsewhere} onNext={go(6)} />,
  ][step];
}

export const WholeFlow: Story = {
  name: '8.0 · The whole flow',
  parameters: note('All the screens below, connected. The code from the message is 123456, the password is noda2026.'),
  render: () => <Flow />,
};

export const FirstScreen: Story = {
  name: '8.1 · Welcome',
  parameters: note(
    'Three slides say what the app is for, each with a picture made of the interface itself. Both buttons stay on every slide: the tour is never in the way.',
  ),
  render: () => <Welcome />,
};

export const Account: Story = {
  name: '8.2 · Create an account',
  parameters: note(
    'Three fields and one consent. Errors wait for the first try, then leave one by one as the fields are fixed. Other ways to sign up are quieter and come after the form.',
  ),
  render: () => <SignUp />,
};

export const Phone: Story = {
  name: '8.3 · Confirm the phone',
  parameters: note(
    'The last digit sends the code, so there is no button. The number is on the screen with a way to change it. The right code is 123456.',
  ),
  render: () => <VerifyPhone />,
};

export const NewPasscode: Story = {
  name: '8.4 · Create a passcode',
  parameters: note(
    'Asks twice, because a typo would lock the person out. A code that is easy to guess, such as 1111 or 1234, is refused before the repeat, not after.',
  ),
  render: () => <CreatePasscode />,
};

export const Biometrics: Story = {
  name: '8.5 · Turn on Face ID',
  parameters: note(
    'Explains before the system asks: a “no” in the system window is hard to undo. “Not now” is a real choice, not small grey text.',
  ),
  render: () => <FaceId />,
};

export const Returning: Story = {
  name: '8.6 · Sign in',
  parameters: note(
    'The number is remembered. A failed try does not say whether the number or the password was wrong, and keeps what was typed. The right password is noda2026.',
  ),
  render: () => <SignIn />,
};

export const Forgot: Story = {
  name: '8.7 · Forgot the password',
  parameters: note(
    'Opens from “Forgot the password?” with the number already filled in. Losing the number itself is a different problem, so support has its own way out at the bottom.',
  ),
  render: () => <ForgotPassword />,
};

export const ResetCode: Story = {
  name: '8.8 · Confirm it’s you',
  parameters: note(
    'The same code screen as in 8.3. The text does not say whether the number has an account, so nobody can use it to look for customers. The right code is 123456.',
  ),
  render: () => <VerifyPhone purpose="reset" />,
};

export const Replacement: Story = {
  name: '8.9 · Choose a new password',
  parameters: note(
    'One field with a button that shows what was typed, not the same password twice. Signing out on other devices is on from the start: people often reset a password because someone else knows it. The old password, noda2026, is refused.',
  ),
  render: () => <NewPassword />,
};

export const Changed: Story = {
  name: '8.10 · Password changed',
  parameters: note(
    'Says what happened to the other devices and lets the person straight in, without asking for the password they have just typed.',
  ),
  render: () => <PasswordChanged />,
};

const next = fn();
const interaction = { tags: ['!dev', '!autodocs'], beforeEach: () => void next.mockClear() };

export const AccountInteraction: Story = {
  ...interaction,
  render: () => <SignUp onNext={next} />,
  play: async ({ canvas }) => {
    const submit = canvas.getByRole('button', { name: 'Continue' });
    await expect(canvas.queryByText('Enter your name as in your passport.')).toBeNull();
    await userEvent.click(submit);
    await expect(canvas.getByText('Enter your name as in your passport.')).toBeVisible();
    await expect(canvas.getByText('We need your consent to open an account.')).toBeVisible();
    await userEvent.type(canvas.getByRole('textbox', { name: 'Full name' }), 'Aleksey Kolesnikov');
    await expect(canvas.queryByText('Enter your name as in your passport.')).toBeNull();
    await userEvent.type(canvas.getByRole('textbox', { name: 'Phone number' }), '4155550142');
    await userEvent.type(canvas.getByLabelText('Password'), 'long enough');
    await userEvent.click(canvas.getByRole('checkbox'));
    await userEvent.click(submit);
    await expect(next).toHaveBeenCalledTimes(1);
  },
};

export const PhoneInteraction: Story = {
  ...interaction,
  render: () => <VerifyPhone onNext={next} />,
  play: async ({ canvas }) => {
    const code = canvas.getByRole('textbox', { name: 'Code from the message' });
    await userEvent.type(code, '111111');
    await expect(await canvas.findByText('Wrong code. Check the message and try again.')).toBeVisible();
    await userEvent.clear(code);
    await userEvent.type(code, '123456');
    await expect(next).toHaveBeenCalledTimes(1);
  },
};

export const NewPasscodeInteraction: Story = {
  ...interaction,
  render: () => <CreatePasscode onNext={next} />,
  play: async ({ canvasElement, canvas }) => {
    const type = async (code: string) => {
      for (const d of code) await userEvent.click(within(canvasElement).getByRole('button', { name: d }));
    };
    const empty = () => waitFor(() => expect(canvas.getByRole('img', { name: /^0 of 4/ })).toBeVisible());
    await type('1234');
    await expect(canvas.getByText('Too easy to guess. Try another one.')).toBeVisible();
    await empty();
    // Twice in a row: the second weak code clears the dots too.
    await type('1111');
    await empty();
    await type('2580');
    await expect(canvas.getByRole('heading', { name: 'Repeat the passcode' })).toBeVisible();
    await type('2581');
    await expect(await canvas.findByText('The codes don’t match. Start again.')).toBeVisible();
    await waitFor(() => expect(canvas.getByRole('heading', { name: 'Create a passcode' })).toBeVisible());
    await type('2580');
    await type('2580');
    await expect(next).toHaveBeenCalledTimes(1);
  },
};

export const ReturningInteraction: Story = {
  ...interaction,
  render: () => <SignIn onNext={next} />,
  play: async ({ canvas }) => {
    const password = canvas.getByLabelText('Password');
    await userEvent.type(password, 'wrong{Enter}');
    await expect(canvas.getByText('That didn’t match')).toBeVisible();
    await expect(password).toHaveValue('wrong');
    await userEvent.clear(password);
    await userEvent.type(password, 'noda2026{Enter}');
    await expect(next).toHaveBeenCalledTimes(1);
  },
};

export const ResetInteraction: Story = {
  ...interaction,
  render: () => <Flow />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'I have an account' }));
    await userEvent.click(canvas.getByText('Forgot the password?'));
    const phone = canvas.getByRole('textbox', { name: 'Phone number' });
    await userEvent.clear(phone);
    await userEvent.click(canvas.getByRole('button', { name: 'Send the code' }));
    await expect(canvas.getByText('Enter the whole number, 10 digits.')).toBeVisible();
    await userEvent.type(phone, '4155550142');
    await userEvent.click(canvas.getByRole('button', { name: 'Send the code' }));
    await userEvent.type(canvas.getByRole('textbox', { name: 'Code from the message' }), '123456');

    const password = canvas.getByLabelText('New password');
    const save = canvas.getByRole('button', { name: 'Save the password' });
    await userEvent.type(password, 'noda202');
    await userEvent.click(save);
    await expect(canvas.getByText('Add 1 more character.')).toBeVisible();
    await userEvent.type(password, '6');
    await expect(canvas.getByText('This is the old password. Choose another one.')).toBeVisible();
    await userEvent.type(password, '!');
    await userEvent.click(canvas.getByRole('checkbox', { name: /Sign out on other devices/ }));
    await userEvent.click(save);
    await expect(canvas.getByRole('heading', { name: 'Password changed' })).toBeVisible();
    await expect(canvas.getByText('Your other devices are still signed in.')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Continue' }));
    await expect(canvas.getByRole('heading', { name: 'You’re in' })).toBeVisible();
  },
};
