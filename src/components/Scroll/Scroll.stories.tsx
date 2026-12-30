import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Scroll, type ScrollProps } from './Scroll';

const rows = [
  ['Coffee Lab', 'Cafe · 14 March', '−$4.50'],
  ['City Taxi', 'Taxi · 13 March', '−$6.12'],
  ['Salary', 'Northwind · 10 March', '+$1,200.00'],
  ['Book Corner', 'Online store · 9 March', '−$32.90'],
  ['Netflix', 'Subscription · 8 March', '−$7.99'],
  ['Pharmacy', 'Health · 7 March', '−$11.40'],
  ['Metro', 'Transport · 7 March', '−$2.60'],
];
const chips = ['All', 'Cafes', 'Taxi', 'Groceries', 'Health', 'Transport', 'Travel', 'Shopping', 'Subscriptions'];

const meta = {
  title: 'Layout/Scroll',
  component: Scroll,
  args: { orientation: 'vertical', visibility: 'none', 'aria-label': 'Transactions' },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] },
    visibility: { control: 'inline-radio', options: ['both', 'start', 'end', 'none'] },
    size: { control: 'number' },
    inset: { control: 'number' },
  },
  render: (args) =>
    args.orientation === 'horizontal' ? (
      <Scroll {...args} className="w-280 max-w-full">
        <ul className="m-0 flex w-max list-none gap-8 p-0 pb-12">
          {chips.map((c) => (
            <li key={c} className="rounded-8 bg-secondary px-12 py-8 text-p2">
              {c}
            </li>
          ))}
        </ul>
      </Scroll>
    ) : (
      <Scroll {...args} className="h-200 w-320 max-w-full">
        <ul className="m-0 list-none p-0">
          {rows.map(([name, meta, amount]) => (
            <li key={name} className="flex items-center justify-between border-b border-secondary py-12 pr-16 text-p2">
              <span>
                <span className="block font-medium text-primary">{name}</span>
                <span className="text-c2 text-secondary">{meta}</span>
              </span>
              <span className="text-primary">{amount}</span>
            </li>
          ))}
        </ul>
      </Scroll>
    ),
} satisfies Meta<typeof Scroll>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Horizontal: Story = { args: { orientation: 'horizontal', 'aria-label': 'Categories' } };
export const WithShadow: Story = { args: { visibility: 'both' } };
export const HorizontalWithShadow: Story = {
  args: { orientation: 'horizontal', visibility: 'both', 'aria-label': 'Categories' },
};

const card = (args: ScrollProps) => (
  <Scroll {...args} data-testid="scroller" className="h-240 w-320 max-w-full rounded-24 bg-secondary">
    <ul className="m-0 flex list-none flex-col gap-8 p-16">
      {rows.map(([name, , amount]) => (
        <li key={name} className="flex justify-between rounded-16 bg-primary p-16 text-p2">
          <span className="text-secondary">{name}</span>
          <span className="font-medium text-primary">{amount}</span>
        </li>
      ))}
    </ul>
  </Scroll>
);

/** A card with 16 px of padding: `inset={16}` puts the bar in the middle of it, and the content keeps its width. */
export const InsidePadding: Story = { args: { inset: 16 }, render: card };

export const InsidePaddingInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { inset: 16 },
  render: card,
  play: async ({ canvasElement }) => {
    const scroller = within(canvasElement).getByTestId('scroller');
    const root = scroller.parentElement as HTMLElement;
    const thumb = await waitFor(() => {
      const found = root.querySelector<HTMLElement>(':scope > [aria-hidden] > div');
      if (!found) throw new Error('No scrollbar yet');
      return found;
    });
    const box = root.getBoundingClientRect();
    const row = within(canvasElement).getAllByRole('listitem')[0].getBoundingClientRect();
    const bar = thumb.getBoundingClientRect();
    // The padding is the same on both sides, and the thumb is as far from the content as from the edge.
    await expect(box.right - row.right).toBe(row.left - box.left);
    await expect(bar.left - row.right).toBe(box.right - bar.right);
    await expect(bar.top - box.top).toBe(16);
    scroller.scrollTop = scroller.scrollHeight;
    await waitFor(() => expect(box.bottom - thumb.getBoundingClientRect().bottom).toBeCloseTo(16, 0));
  },
};

/** A focused field inside draws its own ring; the region draws one only for its own focus. */
export const FocusInsideInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <Scroll {...args} data-testid="scroller" className="h-200 w-320">
      <div className="h-400">
        <input aria-label="Amount" />
      </div>
    </Scroll>
  ),
  play: async ({ canvasElement }) => {
    const root = within(canvasElement).getByTestId('scroller').parentElement as HTMLElement;
    await userEvent.tab();
    await expect(getComputedStyle(root).boxShadow).not.toBe('none');
    await userEvent.tab();
    await expect(within(canvasElement).getByRole('textbox', { name: 'Amount' })).toHaveFocus();
    await expect(getComputedStyle(root).boxShadow).toBe('none');
  },
};
