import type { Meta, StoryObj } from '@storybook/react-vite';
import { PencilSimple } from 'lucevias';
import { Fab } from './Fab';
import { expect, fn, userEvent, within } from 'storybook/test';

const icon = <PencilSimple aria-hidden />;

const meta = {
  title: 'Buttons/FAB',
  component: Fab,
  args: { icon, 'aria-label': 'Compose', variant: 'primary', size: 'md', isDisabled: false, badge: false },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'surface'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    isDisabled: { control: 'boolean' },
    badge: { control: 'boolean' },
    icon: { control: false },
  },
} satisfies Meta<typeof Fab>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AllVariants: Story = {
  render: () => (
    <div className="grid grid-cols-[repeat(3,auto)] items-center justify-start gap-24">
      {(['primary', 'secondary', 'surface'] as const).flatMap((variant) =>
        (['sm', 'md', 'lg'] as const).map((size) => (
          <Fab key={variant + size} variant={variant} size={size} icon={icon} aria-label="Compose" />
        )),
      )}
    </div>
  ),
};

export const Extended: Story = { args: { children: 'Compose', 'aria-label': undefined } };
export const WithNotification: Story = {
  args: { badge: true, 'aria-describedby': 'fab-note' },
  render: (args) => (
    <>
      <Fab {...args} />
      <span id="fab-note" hidden>
        3 new
      </span>
    </>
  ),
};
export const Disabled: Story = { args: { isDisabled: true } };

export const FabInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onPress: fn() },
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Compose' }));
    await expect(args.onPress).toHaveBeenCalledTimes(1);
  },
};
