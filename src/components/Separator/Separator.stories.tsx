import type { Meta, StoryObj } from '@storybook/react-vite';
import { Separator } from './Separator';

const meta = {
  title: 'Layout/Separator',
  component: Separator,
  args: { orientation: 'horizontal', variant: 'default', isDecorative: false },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    variant: { control: 'inline-radio', options: ['default', 'secondary', 'tertiary'] },
  },
  decorators: [
    (Story) => (
      <div className="flex h-48 w-320 max-w-full items-center">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Separator>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex w-320 flex-col gap-16">
      <Separator variant="default" />
      <Separator variant="secondary" />
      <Separator variant="tertiary" />
    </div>
  ),
};

export const Vertical: Story = {
  render: () => (
    <div className="flex h-24 items-center gap-12 text-p2">
      Profile <Separator orientation="vertical" /> Security <Separator orientation="vertical" /> Billing
    </div>
  ),
};

export const Decorative: Story = { args: { isDecorative: true } };
