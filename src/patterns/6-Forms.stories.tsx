import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { CaretLeft, Lightning, Package, Storefront } from 'lucevias';
import { Button } from '../components/Button/Button';
import { Checkbox, CheckboxGroup } from '../components/Checkbox/Checkbox';
import { IconButton } from '../components/IconButton/IconButton';
import { InputOtp } from '../components/InputOtp/InputOtp';
import { Link } from '../components/Link/Link';
import { ModalTrigger } from '../components/Modal/Modal';
import { ResponsiveDialog } from '../components/ResponsiveDialog/ResponsiveDialog';
import { Navbar } from '../components/Navbar/Navbar';
import { RadioButton, RadioButtonGroup } from '../components/RadioButton/RadioButton';
import { TextField } from '../components/TextField/TextField';
import { Island, Screen } from './Screen';

const meta = {
  title: 'Patterns/6 Forms',
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Input is not a punishment: fields accept what people mean and complain only when they cannot guess.',
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const LongFormWithError: Story = {
  name: '6.1 · Long form with an error',
  parameters: {
    docs: {
      description: {
        story:
          'Fields are grouped in cards. An error replaces the description under its field and says how to fix it. The button comes after the last field, not stuck to the bottom: on a long form the person reads to the end first. Choices confirmed by a button are checkboxes, not switches — a switch acts at once.',
      },
    },
  },
  render: () => (
    <Screen
      header={
        <Navbar
          variant="mobile"
          start="New payee"
          menu={<IconButton variant="ghost" icon={<CaretLeft />} aria-label="Back" />}
        />
      }
    >
      <Island title="Payee">
        <div className="flex flex-col gap-16 px-16 pt-8 pb-16">
          <TextField label="Name" defaultValue="Anna Kuznetsova" />
          <TextField
            label="Account number"
            defaultValue="4081 7810"
            isInvalid
            errorMessage="Account number has 20 digits. You entered 8."
          />
          <TextField label="Note" isOptional description="Only you see it." />
        </div>
      </Island>
      <Island title="Notify me">
        <div className="px-16 pt-8 pb-16">
          <CheckboxGroup aria-label="Notify me" defaultValue={['sent']}>
            <Checkbox value="sent">When the money is sent</Checkbox>
            <Checkbox value="arrived">When it arrives</Checkbox>
          </CheckboxGroup>
        </div>
      </Island>
      <div className="px-8">
        <Button size="lg" fullWidth>
          Save payee
        </Button>
      </div>
    </Screen>
  ),
};

const price = (label: string, value: string) => (
  <span className="flex justify-between gap-12">
    <span>{label}</span>
    <span className="font-medium">{value}</span>
  </span>
);

export const RichChoice: Story = {
  name: '6.2 · Choose one, with the price',
  parameters: {
    docs: {
      description: {
        story:
          'If a choice can be shown richer, show it richer: an icon, the term and the price at each option, not a bare radio. The price sits on the right next to the mark, where the eye compares. One — radio on the right; several — checkboxes. The first option is selected, so the button works at once.',
      },
    },
  },
  render: () => (
    <Screen
      header={
        <Navbar
          variant="mobile"
          start="Delivery"
          menu={<IconButton variant="ghost" icon={<CaretLeft />} aria-label="Back" />}
        />
      }
      footer={
        <Button size="lg" fullWidth>
          Continue
        </Button>
      }
    >
      <RadioButtonGroup aria-label="Delivery" defaultValue="courier" className="px-8">
        <RadioButton value="courier" icon={<Package />} description="Tomorrow, 10:00–18:00">
          {price('Courier', '$4.90')}
        </RadioButton>
        <RadioButton value="express" icon={<Lightning />} description="Today within 2 hours">
          {price('Express', '$9.90')}
        </RadioButton>
        <RadioButton value="pickup" icon={<Storefront />} description="From Friday · 3 points nearby">
          {price('Pickup', 'Free')}
        </RadioButton>
      </RadioButtonGroup>
    </Screen>
  ),
};

function OtpScreen() {
  const [left, setLeft] = useState(59);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  useEffect(() => {
    if (!left) return;
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  const resend = () => {
    setLeft(59);
    setCode('');
    setError(undefined);
  };
  return (
    <Screen
      header={
        <Navbar
          variant="mobile"
          start=""
          menu={<IconButton variant="ghost" icon={<CaretLeft />} aria-label="Back" />}
        />
      }
    >
      <div className="flex flex-col gap-24 px-16 pt-8">
        <div className="flex flex-col gap-8">
          <h1 className="m-0 font-heading text-h3">Enter the code</h1>
          <p className="m-0 text-p1 text-secondary">We sent it by SMS to +7 912 ••• •• 47.</p>
        </div>
        <InputOtp
          aria-label="Code from SMS"
          size="md"
          autoFocus
          value={code}
          onChange={(v) => {
            setCode(v);
            setError(undefined);
          }}
          onComplete={(v) => v !== '123456' && setError('Wrong code. Check the SMS and try again.')}
          errorMessage={error}
          isInvalid={!!error}
        />
        <p aria-live="polite" className="m-0 text-p2 text-secondary">
          {left ? (
            <>
              Send again in <span className="tabular-nums">0:{String(left).padStart(2, '0')}</span>
            </>
          ) : (
            <Link size="md" onPress={resend}>
              Send the code again
            </Link>
          )}
        </p>
        <ModalTrigger>
          <Link size="md" className="self-start">
            Didn’t get the code?
          </Link>
          <ResponsiveDialog
            title="Didn’t get the code?"
            footer={
              <Button variant="secondary" slot="close">
                Close
              </Button>
            }
          >
            <ul className="m-0 flex list-disc flex-col gap-8 pl-20 text-p1">
              <li>Check the number: +7 912 ••• •• 47. Wrong? Go back and change it.</li>
              <li>SMS can take up to a minute. Check that the phone has signal.</li>
              <li>Still nothing after a resend? Ask for a call: a robot reads the code.</li>
            </ul>
          </ResponsiveDialog>
        </ModalTrigger>
      </div>
    </Screen>
  );
}

export const OtpCode: Story = {
  name: '6.3 · Code from SMS',
  parameters: {
    docs: {
      description: {
        story:
          'One field for the whole code: paste and SMS autofill work, and the code is checked as soon as the last digit is in, without a button. Resend is locked for a minute and the timer says when it opens. “Didn’t get the code?” explains what to check and offers a call instead. The right code is 123456.',
      },
    },
  },
  render: () => <OtpScreen />,
};
