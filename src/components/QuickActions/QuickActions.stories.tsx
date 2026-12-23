import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowUpRight, ArrowsLeftRight, Plus, QrCode } from 'lucevias';
import { QuickAction, QuickActions } from './QuickActions';

const meta = {
  title: 'Buttons/Quick Actions',
  component: QuickActions,
  args: { variant: 'tile', solidIcons: false, 'aria-label': 'Account actions', children: null },
  argTypes: { variant: { control: 'inline-radio', options: ['tile', 'round'] }, children: { control: false } },
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <QuickActions {...args}>
      <QuickAction icon={<Plus />}>Top up</QuickAction>
      <QuickAction icon={<ArrowUpRight />}>Send</QuickAction>
      <QuickAction icon={<ArrowsLeftRight />}>Exchange</QuickAction>
    </QuickActions>
  ),
} satisfies Meta<typeof QuickActions>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const SolidIcons: Story = { args: { solidIcons: true } };

export const Round: Story = {
  args: { variant: 'round' },
  render: (args) => (
    <QuickActions {...args}>
      <QuickAction icon={<Plus />}>Top up</QuickAction>
      <QuickAction icon={<ArrowUpRight />}>Send</QuickAction>
      <QuickAction icon={<ArrowsLeftRight />}>Exchange</QuickAction>
      <QuickAction icon={<QrCode />}>Scan</QuickAction>
    </QuickActions>
  ),
};

export const Disabled: Story = {
  render: (args) => (
    <QuickActions {...args}>
      <QuickAction icon={<Plus />}>Top up</QuickAction>
      <QuickAction icon={<ArrowUpRight />} isDisabled>
        Send
      </QuickAction>
      <QuickAction icon={<ArrowsLeftRight />}>Exchange</QuickAction>
    </QuickActions>
  ),
};
