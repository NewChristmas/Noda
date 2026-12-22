import type { Meta, StoryObj } from '@storybook/react-vite';
import { CaretRight } from 'lucevias';
import { Avatar } from '../Avatar/Avatar';
import { List, ListItem } from './ListItem';

const meta = {
  title: 'Data Display/List Item',
  component: ListItem,
  args: {
    lines: 2,
    title: 'Anna Kuznetsova',
    description: 'Transfer · 14 March',
    endContent: '−12 500 ₽',
    startContent: <Avatar name="Anna Kuznetsova" size={40} />,
    showDivider: false,
    isSelected: false,
    isDisabled: false,
  },
  argTypes: {
    lines: { control: 'inline-radio', options: [1, 2, 3] },
    startContent: { control: false },
    endContent: { control: 'text' },
  },
} satisfies Meta<typeof ListItem>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  decorators: [
    (Story) => (
      <div className="w-[360px] overflow-hidden rounded-16 border border-secondary bg-primary">
        <ul className="m-0 list-none p-0">
          <Story />
        </ul>
      </div>
    ),
  ],
};

export const Lines: Story = {
  render: () => (
    <List aria-label="Lines" className="w-[360px]">
      <ListItem
        lines={1}
        title="One line · 56"
        startContent={<Avatar name="Coffee Lab" size={40} />}
        endContent="−450 ₽"
        showDivider
      />
      <ListItem
        lines={2}
        title="Two lines · 72"
        description="Cafe · 14 March"
        startContent={<Avatar name="Coffee Lab" size={40} />}
        endContent="−450 ₽"
        showDivider
      />
      <ListItem
        lines={3}
        title="Three lines · 88"
        description="Transfer for the trip. We split the hotel and the tickets in half, so the rest is yours."
        startContent={<Avatar name="Anna Kuznetsova" size={40} />}
        endContent="−12 500 ₽"
      />
    </List>
  ),
};

export const States: Story = {
  render: () => (
    <List aria-label="States" className="w-[360px]">
      <ListItem title="Default" description="Interactive row" onPress={() => {}} showDivider />
      <ListItem title="Selected" description="aria-current" isSelected onPress={() => {}} showDivider />
      <ListItem title="Disabled" description="Not available" isDisabled onPress={() => {}} />
    </List>
  ),
};

export const InsetList: Story = {
  parameters: { layout: 'padded' },
  render: () => (
    <List variant="inset" header="Recent" className="w-[400px]">
      <ListItem
        title="Coffee Lab"
        description="Cafe · 14 March"
        startContent={<Avatar name="Coffee Lab" size={40} />}
        endContent="−450 ₽"
        showDivider
      />
      <ListItem
        title="Salary"
        description="LLC Romashka · 10 March"
        startContent={<Avatar name="Salary" color="teal" size={40} />}
        endContent="+120 000 ₽"
        showDivider
      />
      <ListItem
        title="Yandex Go"
        description="Taxi · 9 March"
        startContent={<Avatar name="Yandex Go" color="orange" size={40} />}
        endContent="−612 ₽"
      />
    </List>
  ),
};

export const Links: Story = {
  render: () => (
    <List aria-label="Accounts" className="w-[360px]">
      <ListItem
        href="#coffee"
        title="Coffee Lab"
        description="Opens the transaction"
        endContent={<CaretRight aria-hidden className="size-16 text-icon-secondary" />}
        showDivider
      />
      <ListItem
        href="#salary"
        title="Salary"
        description="Opens the transaction"
        endContent={<CaretRight aria-hidden className="size-16 text-icon-secondary" />}
      />
    </List>
  ),
};
