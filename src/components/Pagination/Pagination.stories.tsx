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

/** The current-page fill stays on its number while the content above grows, and slides only when the page changes. */
export const MarkStaysOnItemInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  render: function MarkStaysOnItem() {
    const [rows, setRows] = useState(1);
    return (
      <div className="flex flex-col items-start gap-8">
        <button type="button" className="h-24" onClick={() => setRows(9)}>
          Load rows
        </button>
        {Array.from({ length: rows }, (_, i) => (
          <p key={i}>Row {i + 1}</p>
        ))}
        <Pagination pageCount={5} defaultPage={2} />
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const current = () => canvas.getByRole('button', { current: 'page' });
    const moving = () =>
      current()
        .getAnimations({ subtree: true })
        .filter((a) => !(a instanceof CSSTransition));
    const offset = () => {
      const item = current().getBoundingClientRect();
      const mark = current().querySelector('[aria-hidden]')!.getBoundingClientRect();
      return Math.abs(mark.top - item.top);
    };
    const before = current().getBoundingClientRect().top;
    await userEvent.click(canvas.getByRole('button', { name: 'Load rows' }));
    await expect(current().getBoundingClientRect().top).toBeGreaterThan(before + 50);
    await expect(moving()).toHaveLength(0);
    await expect(offset()).toBeLessThan(2);
    await userEvent.click(canvas.getByRole('button', { name: /4/ }));
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) await expect(moving()).toHaveLength(1);
    await expect(offset()).toBeLessThan(2);
  },
};
