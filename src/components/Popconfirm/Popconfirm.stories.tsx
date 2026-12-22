import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../Button/Button';
import { Popconfirm } from './Popconfirm';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';

const meta = {
  title: 'Overlays/Popconfirm',
  component: Popconfirm,
  args: {
    children: null,
    placement: 'top',
    title: 'Delete this template?',
    description: 'Scheduled payments stay as they are.',
    icon: true,
    confirmText: 'Delete',
    cancelText: 'Cancel',
    confirmVariant: 'danger',
  },
  argTypes: {
    placement: { control: 'inline-radio', options: ['top', 'bottom', 'left', 'right'] },
    icon: { control: 'boolean' },
    confirmVariant: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'outline', 'ghost', 'danger', 'danger-soft'],
    },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-320 items-center justify-center p-64">
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
} satisfies Meta<typeof Popconfirm>;
export default meta;
type Story = StoryObj<typeof meta>;

const trigger = <Button variant="secondary">Delete</Button>;

export const Playground: Story = { render: (args) => <Popconfirm {...args}>{trigger}</Popconfirm> };

/** Open on render, for docs and visual tests. */
const open = (args: Partial<React.ComponentProps<typeof Popconfirm>>): Story => ({
  render: (a) => (
    <Popconfirm {...a} {...args} defaultOpen>
      {trigger}
    </Popconfirm>
  ),
});

export const Top: Story = open({ placement: 'top' });
export const Bottom: Story = open({ placement: 'bottom' });
export const Left: Story = open({ placement: 'left' });
export const Right: Story = open({ placement: 'right' });
export const TitleOnly: Story = open({ description: undefined, icon: false });

export const PopconfirmInteraction: Story = {
  ...Playground,
  tags: ['!dev', '!autodocs'],
  args: { onConfirm: fn(), onCancel: fn() },
  play: async ({ canvasElement, args }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Delete' });
    await userEvent.click(trigger);
    let dialog = await screen.findByRole('dialog');
    await expect(dialog).toHaveTextContent('Delete this template?');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    await expect(args.onCancel).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await userEvent.click(trigger);
    dialog = await screen.findByRole('dialog');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));
    await expect(args.onConfirm).toHaveBeenCalledTimes(1);
    await expect(args.onCancel).toHaveBeenCalledTimes(1);
  },
};
