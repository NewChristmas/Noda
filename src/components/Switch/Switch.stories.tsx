import type { Meta, StoryObj } from '@storybook/react-vite';
import { Switch, type SwitchSize } from './Switch';
import { expect, fn, userEvent, within } from 'storybook/test';

const meta = {
  title: 'Forms/Switch',
  component: Switch,
  args: {
    children: 'Push notifications',
    description: 'Payments, transfers and sign-ins',
    size: 'md',
    labelPlacement: 'end',
    thumbIcon: false,
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    labelPlacement: { control: 'inline-radio', options: ['start', 'end'] },
  },
} satisfies Meta<typeof Switch>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AllStates: Story = {
  render: () => (
    <div className="grid grid-cols-[repeat(4,auto)] items-start gap-24">
      {(['sm', 'md', 'lg'] as SwitchSize[]).flatMap((size) =>
        [{}, { defaultSelected: true }].flatMap((sel, i) =>
          [{}, { isDisabled: true }].map((state, j) => (
            <Switch key={`${size}${i}${j}`} size={size} {...sel} {...state}>
              Notifications
            </Switch>
          )),
        ),
      )}
      <Switch labelPlacement="start" defaultSelected>
        Face ID
      </Switch>
    </div>
  ),
};

export const WithThumbIcon: Story = { args: { thumbIcon: true, defaultSelected: true } };

export const SwitchInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  play: async ({ canvasElement, args }) => {
    const toggle = within(canvasElement).getByRole('switch', { name: /Push notifications/ });
    await expect(toggle).not.toBeChecked();
    await userEvent.click(toggle);
    await expect(toggle).toBeChecked();
    await expect(args.onChange).toHaveBeenLastCalledWith(true);
    await userEvent.keyboard(' ');
    await expect(toggle).not.toBeChecked();
  },
};
