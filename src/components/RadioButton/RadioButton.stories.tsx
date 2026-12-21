import type { Meta, StoryObj } from '@storybook/react-vite';
import { CreditCard, Cloud, Lightning } from 'lucevias';
import { RadioButton, RadioButtonGroup, type RadioButtonProps } from './RadioButton';
import { expect, userEvent, within } from 'storybook/test';

type Args = RadioButtonProps & { isSelected?: boolean };

const meta = {
  title: 'Forms/Radio Button',
  component: RadioButton,
  args: {
    value: 'debit',
    children: 'Debit card',
    description: 'Free, delivered in 3 days',
    icon: <CreditCard aria-hidden />,
    layout: 'row',
    indicator: true,
    isDisabled: false,
    isSelected: false,
  },
  argTypes: {
    layout: { control: 'inline-radio', options: ['row', 'card'] },
    icon: { control: false },
    isSelected: { control: 'boolean', description: 'Figma "Selected": the group’s `value`.' },
  },
  // A Radio only works inside a group.
  render: ({ isSelected, ...args }: Args) => (
    <div className="w-320">
      <RadioButtonGroup aria-label="Card" key={String(isSelected)} defaultValue={isSelected ? args.value : undefined}>
        <RadioButton {...args} />
      </RadioButtonGroup>
    </div>
  ),
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Selected: Story = { args: { isSelected: true } };
export const Disabled: Story = { args: { isDisabled: true } };
export const NoIndicator: Story = { args: { indicator: false, isSelected: true } };

const cards = [
  { value: 'debit', label: 'Debit card', description: 'Free, delivered in 3 days', icon: <CreditCard aria-hidden /> },
  { value: 'credit', label: 'Credit card', description: 'Grace period up to 120 days', icon: <Cloud aria-hidden /> },
  { value: 'virtual', label: 'Virtual card', description: 'Ready in a minute', icon: <Lightning aria-hidden /> },
];

export const Group: StoryObj<typeof RadioButtonGroup> = {
  render: () => (
    <div className="w-320">
      <RadioButtonGroup label="Cards" defaultValue="debit">
        {cards.map((c) => (
          <RadioButton key={c.value} value={c.value} description={c.description} icon={c.icon}>
            {c.label}
          </RadioButton>
        ))}
      </RadioButtonGroup>
    </div>
  ),
};

export const GroupHorizontal: StoryObj<typeof RadioButtonGroup> = {
  render: () => (
    <div className="w-640">
      <RadioButtonGroup label="Cards" orientation="horizontal" defaultValue="debit">
        {cards.map((c) => (
          <RadioButton key={c.value} value={c.value} layout="card" description={c.description} icon={c.icon}>
            {c.label}
          </RadioButton>
        ))}
      </RadioButtonGroup>
    </div>
  ),
};

export const GroupGrid: StoryObj<typeof RadioButtonGroup> = {
  render: () => (
    <div className="w-640">
      <RadioButtonGroup label="Cards" layout="grid" description="Pick one." errorMessage="Choose a card." isInvalid>
        {cards.map((c) => (
          <RadioButton key={c.value} value={c.value} layout="card" description={c.description} icon={c.icon}>
            {c.label}
          </RadioButton>
        ))}
      </RadioButtonGroup>
    </div>
  ),
};

export const RadioButtonInteraction: StoryObj<typeof RadioButtonGroup> = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="w-320">
      <RadioButtonGroup label="Cards" defaultValue="debit">
        {cards.map((c) => (
          <RadioButton key={c.value} value={c.value} description={c.description} icon={c.icon}>
            {c.label}
          </RadioButton>
        ))}
      </RadioButtonGroup>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('radio', { name: /Debit card/ })).toBeChecked();
    await userEvent.click(c.getByRole('radio', { name: /Credit card/ }));
    await expect(c.getByRole('radio', { name: /Credit card/ })).toBeChecked();
    await expect(c.getByRole('radio', { name: /Debit card/ })).not.toBeChecked();
  },
};
