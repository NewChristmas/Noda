import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Selection } from 'react-aria-components';
import { CreditCard, Bank } from 'lucevias';
import { ListBox, ListBoxItem, ListBoxSection } from './ListBox';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

const meta = {
  title: 'Selection/List Box',
  component: ListBox,
  args: { variant: 'bordered', size: 'md', selectionMode: 'single', 'aria-label': 'Cards' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['plain', 'bordered'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="w-320">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ListBox>;
export default meta;
type Story = StoryObj<typeof meta>;

const cards = (
  <>
    <ListBoxItem id="visa" description="Main card" startContent={<CreditCard />}>
      Visa ·· 4821
    </ListBoxItem>
    <ListBoxItem id="mc" description="Travel" startContent={<CreditCard />}>
      Mastercard ·· 1190
    </ListBoxItem>
    <ListBoxItem id="amex" description="Salary" startContent={<CreditCard />}>
      Amex ·· 0042
    </ListBoxItem>
    <ListBoxItem id="credit" isDisabled description="Limit $1,500" startContent={<CreditCard />}>
      Credit card ·· 7712
    </ListBoxItem>
  </>
);

export const Playground: Story = {
  args: { defaultSelectedKeys: ['visa'] },
  render: (args) => <ListBox {...args}>{cards}</ListBox>,
};

export const Multiple: Story = {
  args: { selectionMode: 'multiple', defaultSelectedKeys: ['visa', 'amex'] },
  render: (args) => <ListBox {...args}>{cards}</ListBox>,
};

/** Selected rows next to each other share one fill. */
export const SelectedNeighbours: Story = {
  args: { selectionMode: 'multiple', defaultSelectedKeys: ['visa', 'amex', 'deposit'] },
  render: (args) => (
    <ListBox {...args}>
      <ListBoxItem id="visa">Visa ·· 4821</ListBoxItem>
      <ListBoxItem id="amex">Amex ·· 0042</ListBoxItem>
      <ListBoxItem id="savings">Savings account</ListBoxItem>
      <ListBoxItem id="deposit">Deposit</ListBoxItem>
    </ListBox>
  ),
};

export const Small: Story = {
  args: { size: 'sm', defaultSelectedKeys: ['mc'] },
  render: (args) => <ListBox {...args}>{cards}</ListBox>,
};

export const Plain: Story = {
  args: { variant: 'plain', defaultSelectedKeys: ['visa'] },
  render: (args) => <ListBox {...args}>{cards}</ListBox>,
};

export const Sections: Story = {
  args: { defaultSelectedKeys: ['savings'] },
  render: (args) => (
    <ListBox {...args}>
      <ListBoxSection title="Cards">
        <ListBoxItem id="visa">Visa ·· 4821</ListBoxItem>
        <ListBoxItem id="amex">Amex ·· 0042</ListBoxItem>
      </ListBoxSection>
      <ListBoxSection title="Accounts">
        <ListBoxItem id="savings" startContent={<Bank />}>
          Savings account
        </ListBoxItem>
      </ListBoxSection>
    </ListBox>
  ),
};

export const Empty: Story = { render: (args) => <ListBox {...args}>{[]}</ListBox> };
export const Loading: Story = {
  render: (args) => (
    <ListBox {...args} isLoading>
      {[]}
    </ListBox>
  ),
};

export const Controlled: Story = {
  args: { selectionMode: 'multiple' },
  render: (args) => {
    const [keys, setKeys] = useState<Selection>(new Set(['mc']));
    return (
      <div className="flex flex-col gap-8">
        <ListBox {...args} selectedKeys={keys} onSelectionChange={setKeys}>
          {cards}
        </ListBox>
        <span className="text-p3 text-secondary">Selected: {keys === 'all' ? 'all' : [...keys].join(', ')}</span>
      </div>
    );
  },
};

export const ListBoxInteraction: Story = {
  ...Playground,
  tags: ['!dev', '!autodocs'],
  args: { defaultSelectedKeys: ['visa'], onSelectionChange: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('option', { name: /Visa/ })).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(c.getByRole('option', { name: /Amex/ }));
    await expect(c.getByRole('option', { name: /Amex/ })).toHaveAttribute('aria-selected', 'true');
    await expect(c.getByRole('option', { name: /Visa/ })).toHaveAttribute('aria-selected', 'false');
    await expect(args.onSelectionChange).toHaveBeenCalledTimes(1);
    await expect(c.getByRole('option', { name: /Credit card/ })).toHaveAttribute('aria-disabled', 'true');
    await userEvent.keyboard('{ArrowUp}');
    await expect(c.getByRole('option', { name: /Mastercard/ })).toHaveFocus();
  },
};

export const JoinedFill: Story = {
  ...SelectedNeighbours,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // For a moment before the rows, React Aria shows the empty state, which is an option too.
    await waitFor(() => expect(canvas.getAllByRole('option')).toHaveLength(4));
    const options = canvas.getAllByRole('option');
    // Of every row: is its fill flat at the top, flat at the bottom, and does it reach the next row.
    const shape = () =>
      options.map((row) => {
        const fill = getComputedStyle(row, '::before');
        const flat = (radius: string) => (parseFloat(radius) === 0 ? 'flat' : 'round');
        return `${flat(fill.borderTopLeftRadius)} ${flat(fill.borderBottomLeftRadius)} ${fill.bottom}`;
      });
    const alone = 'round round 0px';
    await waitFor(() => expect(shape()).toEqual(['round flat -2px', 'flat round 0px', alone, alone]));
    await userEvent.click(options[2]);
    await waitFor(() =>
      expect(shape()).toEqual(['round flat -2px', 'flat flat -2px', 'flat flat -2px', 'flat round 0px']),
    );
    await userEvent.click(options[1]);
    await waitFor(() => expect(shape()).toEqual([alone, alone, 'round flat -2px', 'flat round 0px']));
  },
};
