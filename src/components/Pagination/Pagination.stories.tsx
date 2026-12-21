import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Pagination } from './Pagination';

const meta = {
  title: 'Navigation/Pagination',
  component: Pagination,
  args: { variant: 'pages', size: 'md', pageCount: 50, defaultPage: 3 },
  argTypes: {
    variant: { control: 'inline-radio', options: ['pages', 'compact'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    children: { control: false },
    page: { control: false },
  },
} satisfies Meta<typeof Pagination>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Test-only: runs the interaction of Playground; hidden from the sidebar and docs. */
export const PlaygroundInteraction: Story = {
  ...Playground,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('button', { name: 'Page 3' })).toHaveAttribute('aria-current', 'page');
    await userEvent.click(c.getByRole('button', { name: 'Next page' }));
    await expect(c.getByRole('button', { name: 'Page 4' })).toHaveAttribute('aria-current', 'page');
  },
};

export const Compact: Story = { args: { variant: 'compact', defaultPage: 2 } };

export const Small: Story = { args: { size: 'sm' } };

export const FirstAndLastPage: Story = {
  render: (args) => (
    <div className="flex flex-col gap-16">
      <Pagination {...args} defaultPage={1} aria-label="First page" />
      <Pagination {...args} defaultPage={50} aria-label="Last page" />
    </div>
  ),
};

export const Controlled: Story = {
  render: (args) => {
    const [page, setPage] = useState(10);
    return <Pagination {...args} page={page} onPageChange={setPage} />;
  },
};

export const CustomItems: Story = {
  render: (args) => (
    <Pagination {...args}>
      <li>
        <Pagination.Item type="previous" isDisabled />
      </li>
      <li>
        <Pagination.Item page={1} isSelected />
      </li>
      <li>
        <Pagination.Item page={2} />
      </li>
      <li>
        <Pagination.Item type="ellipsis" />
      </li>
      <li>
        <Pagination.Item page={9} />
      </li>
      <li>
        <Pagination.Item type="next" />
      </li>
    </Pagination>
  ),
};
