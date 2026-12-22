import type { Meta, StoryObj } from '@storybook/react-vite';
import { CreditCard, Cloud, Lightning } from 'lucevias';
import { CheckboxButton, CheckboxButtonGroup } from './CheckboxButton';
import { expect, fn, userEvent, within } from 'storybook/test';

const meta = {
  title: 'Forms/Checkbox Button',
  component: CheckboxButton,
  args: {
    children: 'Debit card',
    description: 'Free, delivered in 3 days',
    icon: <CreditCard aria-hidden />,
    layout: 'row',
    indicator: true,
    isDisabled: false,
  },
  argTypes: { layout: { control: 'inline-radio', options: ['row', 'card'] }, icon: { control: false } },
  render: (args) => (
    <div className="w-320">
      <CheckboxButton {...args} />
    </div>
  ),
} satisfies Meta<typeof CheckboxButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Selected: Story = { args: { defaultSelected: true } };
export const Disabled: Story = { args: { isDisabled: true } };
export const Invalid: Story = { args: { isInvalid: true, defaultSelected: true } };
export const NoIndicator: Story = { args: { indicator: false, defaultSelected: true } };

const cards = [
  { value: 'debit', label: 'Debit card', description: 'Free, delivered in 3 days', icon: <CreditCard aria-hidden /> },
  { value: 'credit', label: 'Credit card', description: 'Grace period up to 120 days', icon: <Cloud aria-hidden /> },
  { value: 'virtual', label: 'Virtual card', description: 'Ready in a minute', icon: <Lightning aria-hidden /> },
];

export const Group: StoryObj<typeof CheckboxButtonGroup> = {
  render: () => (
    <div className="w-320">
      <CheckboxButtonGroup label="Cards" defaultValue={['debit']}>
        {cards.map((c) => (
          <CheckboxButton key={c.value} value={c.value} description={c.description} icon={c.icon}>
            {c.label}
          </CheckboxButton>
        ))}
      </CheckboxButtonGroup>
    </div>
  ),
};

export const GroupHorizontal: StoryObj<typeof CheckboxButtonGroup> = {
  render: () => (
    <div className="w-640">
      <CheckboxButtonGroup label="Cards" orientation="horizontal" defaultValue={['debit']}>
        {cards.map((c) => (
          <CheckboxButton key={c.value} value={c.value} layout="card" description={c.description} icon={c.icon}>
            {c.label}
          </CheckboxButton>
        ))}
      </CheckboxButtonGroup>
    </div>
  ),
};

export const GroupGrid: StoryObj<typeof CheckboxButtonGroup> = {
  render: () => (
    <div className="w-640">
      <CheckboxButtonGroup
        label="Cards"
        layout="grid"
        description="Pick any number."
        errorMessage="Choose at least one card."
        isInvalid
        defaultValue={[]}
      >
        {cards.map((c) => (
          <CheckboxButton key={c.value} value={c.value} layout="card" description={c.description} icon={c.icon}>
            {c.label}
          </CheckboxButton>
        ))}
      </CheckboxButtonGroup>
    </div>
  ),
};

export const CheckboxButtonInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  play: async ({ canvasElement, args }) => {
    const box = within(canvasElement).getByRole('checkbox', { name: /Debit card/ });
    await userEvent.click(box);
    await expect(box).toBeChecked();
    await expect(args.onChange).toHaveBeenLastCalledWith(true);
    await userEvent.click(box);
    await expect(box).not.toBeChecked();
  },
};
