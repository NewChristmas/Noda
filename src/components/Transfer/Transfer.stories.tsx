import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Key } from 'react-aria-components';
import { Transfer, type TransferItem } from './Transfer';

const items: TransferItem[] = [
  { id: 1, label: 'Card •• 4821', meta: 'Visa' },
  { id: 2, label: 'Card •• 1029', meta: 'Mir' },
  { id: 3, label: 'Card •• 5544', meta: 'Mastercard' },
  { id: 4, label: 'Virtual card •• 0081', meta: 'Visa' },
  { id: 5, label: 'Card •• 3300', meta: 'Expired', isDisabled: true },
  { id: 6, label: 'Card •• 7310', meta: 'Mir' },
];

const meta = {
  title: 'Selection/Transfer',
  component: Transfer,
  args: { items, defaultValue: [6], titles: ['Available', 'In budget "Travel"'], isSearchable: true },
  argTypes: { items: { control: false }, value: { control: false }, defaultValue: { control: false } },
  parameters: { docs: { story: { inline: false, iframeHeight: 420 } } },
} satisfies Meta<typeof Transfer>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Compact, fully visible version for the docs Hero: narrow lists, no search, fewer items. */
export const Preview: Story = {
  args: { items: items.slice(0, 4).map((i) => ({ ...i, label: String(i.label).replace('Virtual card', 'Card').replace('Card ', '') })), defaultValue: [3], isSearchable: false, titles: ['From', 'To'] },
  parameters: { layout: 'fullscreen', docs: { story: { inline: false, iframeHeight: 240 } } },
  render: (args) => <div className="flex justify-center p-4"><Transfer {...args} className="gap-8! [&_section]:h-224! [&_section]:w-112!" /></div>,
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
        <p className="text-p2 text-secondary">Target ids: {ids.join(', ') || 'none'}</p>
      </div>
    );
  },
};
