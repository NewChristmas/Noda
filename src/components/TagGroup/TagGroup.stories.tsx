import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Tag, TagGroup } from './TagGroup';
import type { ChipColor } from '../Chip/Chip';
import { expect, userEvent, within } from 'storybook/test';

const items: { id: string; name: string; color: ChipColor }[] = [
  { id: 'groceries', name: 'Groceries', color: 'green' },
  { id: 'transport', name: 'Transport', color: 'blue' },
  { id: 'cafes', name: 'Cafés', color: 'orange' },
  { id: 'subscriptions', name: 'Subscriptions', color: 'purple' },
  { id: 'health', name: 'Health', color: 'red' },
  { id: 'travel', name: 'Travel', color: 'teal' },
];

const meta = {
  title: 'Selection/Tag Group',
  component: TagGroup,
  args: { size: 'md', label: 'Categories', description: 'Applied to this transaction', selectionMode: 'none' },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] },
    label: { control: 'text' },
    description: { control: 'text' },
    children: { control: false },
    items: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="w-400 max-w-full p-24">
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <TagGroup {...args} items={items}>
      {(item: (typeof items)[number]) => (
        <Tag id={item.id} color={item.color}>
          {item.name}
        </Tag>
      )}
    </TagGroup>
  ),
} satisfies Meta<typeof TagGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Removable: Story = {
  render: (args) => {
    const [list, setList] = useState(items);
    return (
      <TagGroup
        {...args}
        items={list}
        onRemove={(keys) => setList((l) => l.filter((i) => !keys.has(i.id)))}
        renderEmptyState={() => 'No categories'}
      >
        {(item: (typeof items)[number]) => (
          <Tag id={item.id} color={item.color}>
            {item.name}
          </Tag>
        )}
      </TagGroup>
    );
  },
};

export const Selectable: Story = {
  args: { selectionMode: 'multiple', label: 'Filter by category', description: undefined },
};
export const Small: Story = { args: { size: 'sm' } };
export const WithoutLabel: Story = { args: { label: undefined, description: undefined, 'aria-label': 'Categories' } };

export const TagGroupRemoveInteraction: Story = {
  ...Removable,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getAllByRole('row')).toHaveLength(6);
    await userEvent.click(c.getAllByRole('button', { name: /Remove/ })[0]);
    await expect(c.queryByText('Groceries')).toBeNull();
    await expect(c.getAllByRole('row')).toHaveLength(5);
  },
};

export const TagGroupSelectInteraction: Story = {
  ...Selectable,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const transport = c.getByRole('row', { name: 'Transport' });
    await userEvent.click(transport);
    await expect(transport).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(c.getByRole('row', { name: 'Health' }));
    await expect(transport).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(transport);
    await expect(transport).toHaveAttribute('aria-selected', 'false');
  },
};
