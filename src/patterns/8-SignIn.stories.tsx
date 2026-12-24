import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../components/Button/Button';
import { EmptyState } from '../components/EmptyState/EmptyState';
import { CreatePasscode } from './screens/CreatePasscode';
import { FaceId } from './screens/FaceId';
import { AppScreen } from './screens/parts';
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
  const go = (to: number) => () => setStep(to);
  return [
    <Welcome key="welcome" onSignUp={go(1)} onSignIn={go(5)} />,
    <SignUp key="sign-up" onBack={go(0)} onNext={go(2)} />,
    <VerifyPhone key="phone" onBack={go(1)} onNext={go(3)} />,
    <CreatePasscode key="passcode" onBack={go(2)} onNext={go(4)} />,
    <FaceId key="face" onBack={go(3)} onNext={go(6)} />,
    <SignIn key="sign-in" onBack={go(0)} onNext={go(6)} onSignUp={go(1)} />,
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
    await userEvent.type(canvas.getByRole('textbox', { name: 'Full name' }), 'Anna Kuznetsova');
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
