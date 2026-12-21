import type { Meta, StoryObj } from '@storybook/react-vite';
import { Alert, type AlertColor, type AlertVariant } from './Alert';
import { Button } from '../Button/Button';
import { expect, fn, userEvent, within } from 'storybook/test';

const meta = {
  title: 'Feedback/Alert',
  component: Alert,
  args: {
    color: 'default',
    variant: 'soft',
    size: 'md',
    title: 'Statement is ready',
    description: 'Your March statement is available to download.',
    isClosable: false,
    hideIcon: false,
  },
  argTypes: {
    color: { control: 'select', options: ['default', 'accent', 'success', 'warning', 'danger'] },
    variant: { control: 'inline-radio', options: ['soft', 'outline', 'solid'] },
    size: { control: 'inline-radio', options: ['md', 'sm'] },
    role: { control: 'inline-radio', options: [undefined, 'alert', 'status', 'none'] },
  },
  decorators: [
    (Story) => (
      <div className="w-480">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Alert>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const copy: Record<AlertColor, string> = {
  default: 'Statement is ready',
  accent: 'New feature',
  success: 'Transfer sent',
  warning: 'Limit almost reached',
  danger: 'Payment declined',
};

export const Statuses: Story = {
  render: () => (
    <div className="flex flex-col gap-12">
      {(Object.keys(copy) as AlertColor[]).map((color) => (
        <Alert key={color} color={color} title={copy[color]} description="Short explanation of what happened." />
      ))}
    </div>
  ),
};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-12">
      {(['soft', 'outline', 'solid'] as AlertVariant[]).map((variant) => (
        <Alert
          key={variant}
          color="accent"
          variant={variant}
          title={variant}
          description="Same message, three surfaces."
        />
      ))}
    </div>
  ),
};

export const WithActions: Story = {
  args: {
    color: 'danger',
    title: 'Payment declined',
    description: 'The card is blocked. Contact support to unblock it.',
    endContent: (
      <>
        <Button size="sm" variant="secondary">
          Details
        </Button>
        <Button size="sm" variant="ghost">
          Dismiss
        </Button>
      </>
    ),
  },
};

export const Closable: Story = {
  args: { color: 'success', title: 'Transfer sent', description: '12 500 ₽ was sent to Anna K.', isClosable: true },
};

export const Small: Story = {
  args: {
    size: 'sm',
    color: 'warning',
    title: 'Limit almost reached',
    description: 'You have used 90 % of your monthly limit.',
    isClosable: true,
  },
};

export const AlertCloseInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { isClosable: true, onClose: fn() },
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Dismiss' }));
    await expect(args.onClose).toHaveBeenCalledTimes(1);
  },
};
