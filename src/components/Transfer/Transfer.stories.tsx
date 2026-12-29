import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Key } from 'react-aria-components';
import { Transfer, type TransferItem } from './Transfer';
import { expect, fn, userEvent, within } from 'storybook/test';

const items: TransferItem[] = [
  { id: 1, label: 'Salary card •• 4821', meta: '$12,600.78' },
  { id: 2, label: 'Travel card •• 1029', meta: '€840.00' },
  { id: 3, label: 'Savings •• 5544', meta: '$8,240.00' },
  { id: 4, label: 'Virtual card •• 0081', meta: '$120.50' },
  { id: 5, label: 'Old card •• 3300', meta: 'Expired in June', isDisabled: true },
  { id: 6, label: 'Family card •• 7310', meta: '$310.20' },
];

const meta = {
  title: 'Selection/Transfer',
  component: Transfer,
  args: { items, defaultValue: [6], titles: ['My accounts', 'In the Travel budget'], isSearchable: true },
  argTypes: { items: { control: false }, value: { control: false }, defaultValue: { control: false } },
  parameters: { docs: { story: { inline: false, iframeHeight: 420 } } },
} satisfies Meta<typeof Transfer>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Docs preview: no search and fewer items, so both lists fit the frame. */
export const Preview: Story = {
  args: { items: items.slice(0, 4), defaultValue: [3], isSearchable: false },
  render: (args) => <Transfer {...args} className="[&_section]:h-280! [&_section]:w-240!" />,
  parameters: { docs: { story: { inline: false, iframeHeight: 360 } } },
};
export const WithoutSearch: Story = { args: { isSearchable: false } };
export const EmptyTarget: Story = { args: { defaultValue: [] } };
export const AllMoved: Story = { args: { defaultValue: [1, 2, 3, 4, 5, 6] } };
export const Disabled: Story = { args: { isDisabled: true } };

export const Controlled: Story = {
  render: (args) => {
    const [ids, setIds] = useState<Key[]>([1]);
    return (
      <div className="flex flex-col gap-16">
        <Transfer {...args} value={ids} onChange={setIds} />
        <p className="text-p2 text-secondary">
          The budget counts {ids.length} of {items.length} accounts.
        </p>
      </div>
    );
  },
};

export const TransferInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const available = within(c.getByRole('region', { name: 'My accounts' }));
    const toTarget = c.getByRole('button', { name: /Move to in the travel budget/i });
    await expect(toTarget).toBeDisabled();
    await userEvent.click(available.getByText('Salary card •• 4821'));
    await expect(toTarget).toBeEnabled();
    await userEvent.click(toTarget);
    await expect(args.onChange).toHaveBeenLastCalledWith(expect.arrayContaining([6, 1]));
    const target = within(c.getByRole('region', { name: 'In the Travel budget' }));
    await expect(target.getByText('Salary card •• 4821')).toBeInTheDocument();
    await userEvent.type(available.getByRole('searchbox'), '5544');
    await expect(available.queryByText('Travel card •• 1029')).toBeNull();
    await expect(available.getByText('Savings •• 5544')).toBeInTheDocument();
  },
};
