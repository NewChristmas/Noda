import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Switch } from '../Switch/Switch';
import { PaymentCard, PaymentCardStack } from './PaymentCard';

/** A neutral wordmark for the demos; pass the real network or bank logo in your product. */
const Mark = () => <span className="font-heading text-h6 font-semibold tracking-tight lowercase">noda</span>;

const meta = {
  title: 'Finance/Payment Card',
  component: PaymentCard,
  args: {
    label: 'Everyday',
    number: '4000 1234 5678 4821',
    holder: 'Alex Morgan',
    expiry: '08/29',
    cvv: '417',
    appearance: 'dark',
    isFrozen: false,
    showControls: true,
    width: 340,
    brand: <Mark />,
  },
  argTypes: {
    appearance: { control: 'inline-radio', options: ['dark', 'light', 'accent'] },
    brand: { control: false },
  },
  parameters: { docs: { story: { iframeHeight: 300 } } },
} satisfies Meta<typeof PaymentCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Appearances: Story = {
  render: (args) => (
    <div className="flex flex-wrap gap-16">
      <PaymentCard {...args} appearance="dark" width={280} />
      <PaymentCard {...args} appearance="light" label="Travel" width={280} />
      <PaymentCard {...args} appearance="accent" label="Savings" width={280} />
    </div>
  ),
};

export const NumberShown: Story = { args: { defaultNumberVisible: true } };
export const Back: Story = { args: { defaultFlipped: true } };

export const Frozen: Story = {
  render: function Render(args) {
    const [frozen, setFrozen] = useState(true);
    return (
      <div className="flex flex-col items-start gap-16">
        <PaymentCard {...args} isFrozen={frozen} />
        <Switch isSelected={frozen} onChange={setFrozen}>
          Freeze card
        </Switch>
      </div>
    );
  },
};

/** Only the last four digits are known on the client: no eye button. */
export const LastFourOnly: Story = { args: { number: undefined, last4: '4821', cvv: undefined } };

export const Stack: Story = {
  parameters: { docs: { story: { iframeHeight: 340 } } },
  render: (args) => (
    <PaymentCardStack aria-label="My cards">
      <PaymentCard {...args} key="a" />
      <PaymentCard {...args} key="b" appearance="accent" label="Savings" number="4000 9876 5432 1098" />
      <PaymentCard {...args} key="c" appearance="light" label="Travel" number="4000 5555 0000 7310" />
    </PaymentCardStack>
  ),
};
