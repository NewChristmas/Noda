import type { Meta, StoryObj } from '@storybook/react-vite';
import { TextLoop } from './TextLoop';

const meta = {
  title: 'Animation/Text Loop',
  component: TextLoop,
  args: { items: ['payments', 'transfers', 'savings', 'investments'], interval: 2000, paused: false },
} satisfies Meta<typeof TextLoop>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  // On a slow machine axe can meet a word halfway through its fade. `Paused` checks the contrast of a word that stands still.
  parameters: { a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } } },
  render: (args) => (
    <p className="font-heading text-h3 text-primary">
      One app for <TextLoop {...args} className="text-link-default" />
    </p>
  ),
};

export const Paused: Story = { ...Playground, args: { paused: true }, parameters: {} };
