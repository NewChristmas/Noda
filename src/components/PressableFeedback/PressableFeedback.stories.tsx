import type { Meta, StoryObj } from '@storybook/react-vite';
import { Check } from 'lucevias';
import { PressableFeedback } from './PressableFeedback';
import { HoldButton } from './HoldButton';

const meta = {
  title: 'Animation/Pressable Feedback',
  component: PressableFeedback,
  args: { variant: 'ripple', holdDuration: 1200, children: 'Pay with one tap', isDisabled: false },
  argTypes: {
    variant: { control: 'select', options: ['ripple', 'highlight', 'hold-to-confirm'] },
    holdDuration: { control: { type: 'number', step: 100 } },
    isDisabled: { control: 'boolean' },
  },
} satisfies Meta<typeof PressableFeedback>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Ripple: Story = {};
export const Highlight: Story = { args: { variant: 'highlight', children: 'Add to favourites' } };

export const HoldToConfirm: Story = {
  args: { variant: 'hold-to-confirm', hint: 'Press and hold to delete', announcement: 'Deleted' },
  render: (args) => (
    <PressableFeedback {...args}>
      {(phase) =>
        phase === 'complete' ? (
          <>
            <Check aria-hidden />
            Deleted
          </>
        ) : phase === 'pressed' ? (
          'Keep holding…'
        ) : (
          'Hold to delete'
        )
      }
    </PressableFeedback>
  ),
};

export const HoldToPublish: StoryObj<typeof HoldButton> = {
  render: () => <HoldButton label="Hold to send payment" doneLabel="Payment sent" />,
};

export const Disabled: Story = { args: { isDisabled: true } };
