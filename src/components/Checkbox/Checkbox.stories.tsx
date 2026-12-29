import type { Meta, StoryObj } from '@storybook/react-vite';
import { Checkbox, CheckboxGroup, type CheckboxSize } from './Checkbox';
import { expect, fn, userEvent, within } from 'storybook/test';

const meta = {
  title: 'Forms/Checkbox',
  component: Checkbox,
  args: { children: 'Save this card', description: 'Next time you pay in one tap', size: 'md' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md'] } },
} satisfies Meta<typeof Checkbox>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AllStates: Story = {
  render: () => (
    <div className="grid grid-cols-[repeat(5,auto)] items-start gap-24">
      {(['sm', 'md'] as CheckboxSize[]).flatMap((size) =>
        [{}, { defaultSelected: true }, { isIndeterminate: true }].flatMap((value, i) =>
          [{}, { isInvalid: true }, { isDisabled: true }].map((state, j) => (
            <Checkbox key={`${size}${i}${j}`} size={size} {...value} {...state}>
              Save card
            </Checkbox>
          )),
        ),
      )}
    </div>
  ),
};

export const GroupInvalid: StoryObj<typeof CheckboxGroup> = {
  render: () => (
    <CheckboxGroup label="Notifications" isInvalid errorMessage="Choose at least one channel.">
      <Checkbox value="email">Email</Checkbox>
      <Checkbox value="sms">SMS</Checkbox>
    </CheckboxGroup>
  ),
};

export const Group: StoryObj<typeof CheckboxGroup> = {
  render: () => (
    <div className="flex gap-48">
      {(['vertical', 'horizontal'] as const).map((orientation) => (
        <CheckboxGroup
          key={orientation}
          label="Notifications"
          description="Choose at least one channel."
          orientation={orientation}
          defaultValue={['email']}
        >
          <Checkbox value="email">Email</Checkbox>
          <Checkbox value="sms">SMS</Checkbox>
          <Checkbox value="push">Push</Checkbox>
        </CheckboxGroup>
      ))}
    </div>
  ),
};

export const CheckboxInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  play: async ({ canvasElement, args }) => {
    const box = within(canvasElement).getByRole('checkbox', { name: /Save this card/ });
    await expect(box).not.toBeChecked();
    await userEvent.click(box);
    await expect(box).toBeChecked();
    await expect(args.onChange).toHaveBeenLastCalledWith(true);
    await userEvent.keyboard(' ');
    await expect(box).not.toBeChecked();
    await expect(args.onChange).toHaveBeenLastCalledWith(false);
  },
};

export const CheckboxDisabledInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn(), isDisabled: true },
  play: async ({ canvasElement, args }) => {
    const box = within(canvasElement).getByRole('checkbox');
    await expect(box).toBeDisabled();
    await userEvent.click(box, { pointerEventsCheck: 0 });
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};
