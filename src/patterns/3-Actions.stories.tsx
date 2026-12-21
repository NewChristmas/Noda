import type { Meta, StoryObj } from '@storybook/react-vite';
import { CaretLeft } from 'lucevias';
import { Button } from '../components/Button/Button';
import { IconButton } from '../components/IconButton/IconButton';
import { Navbar } from '../components/Navbar/Navbar';
import { Island, Screen } from './Screen';

const meta = {
  title: 'Patterns/3 Bottom and actions',
  parameters: {
    layout: 'centered',
    docs: {
      description: { component: 'The main action is under the thumb. Two buttons at most; a fill means “press it”.' },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const StickyMainButton: Story = {
  name: '3.1 · Bottom of the screen with the main button',
  parameters: {
    docs: {
      description: {
        story:
          'On a short screen the button sticks to the bottom, full width, `lg`. The content fades under it, so the edge is soft and the last row stays readable. A long form puts the button after the last field instead (6.1).',
      },
    },
  },
  render: () => (
    <Screen
      header={
        <Navbar
          variant="mobile"
          start="Transfer"
          menu={<IconButton variant="ghost" icon={<CaretLeft />} aria-label="Back" />}
        />
      }
      footer={
        <Button size="lg" fullWidth>
          Send $120.00
        </Button>
      }
    >
      <Island title="To">
        <p className="px-16 pb-16 text-p1">Anna Kuznetsova · •• 4821</p>
      </Island>
      <Island title="Details">
        <dl className="grid grid-cols-[1fr_auto] gap-y-8 px-16 pb-16 text-p2">
          <dt className="text-secondary">Amount</dt>
          <dd>$120.00</dd>
          <dt className="text-secondary">Fee</dt>
          <dd>$0.00</dd>
          <dt className="text-secondary">Arrives</dt>
          <dd>Within a minute</dd>
        </dl>
      </Island>
    </Screen>
  ),
};
