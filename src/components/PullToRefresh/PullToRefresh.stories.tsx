import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor, within } from 'storybook/test';
import { Avatar, type AvatarColor } from '../Avatar/Avatar';
import { PullToRefresh, PullToRefreshIndicator, type PullToRefreshProps } from './PullToRefresh';

const meta = {
  title: 'Feedback/Pull to Refresh',
  component: PullToRefresh,
  args: { onRefresh: () => new Promise((r) => setTimeout(r, 1200)), threshold: 64, desktop: true },
  argTypes: { threshold: { control: { type: 'range', min: 40, max: 120, step: 4 } } },
  parameters: { layout: 'centered' },
} satisfies Meta<typeof PullToRefresh>;
export default meta;
type Story = StoryObj<typeof meta>;

interface Row {
  id: number;
  name: string;
  text: string;
  color: AvatarColor;
  fresh: boolean;
}
const people: Omit<Row, 'id' | 'fresh'>[] = [
  { name: 'Anna Kuznetsova', text: 'Sent you 12 500 ₽', color: 'blue' },
  { name: 'Coffee Lab', text: 'Cashback 45 ₽ credited', color: 'orange' },
  { name: 'Ivan Petrov', text: 'Requested 3 000 ₽', color: 'teal' },
  { name: 'Ozon', text: 'Order #4821 is on its way', color: 'purple' },
  { name: 'Netflix', text: 'Subscription renewed', color: 'magenta' },
  { name: 'Maria Sokolova', text: 'Split the bill with you', color: 'default' },
];
const incoming = ['Salary', 'Yandex Go', 'Pavel Orlov', 'Lamoda', 'Masha', 'Gym'];

function Inbox(args: Partial<PullToRefreshProps>) {
  const [rows, setRows] = useState<Row[]>(people.map((p, i) => ({ ...p, id: i, fresh: false })));
  const [updated, setUpdated] = useState('Updated 5 min ago');
  const refresh = async () => {
    await args.onRefresh?.();
    setRows((r) => [
      { name: incoming[r.length % incoming.length], text: 'New transaction', color: 'blue', id: r.length, fresh: true },
      ...r.map((x) => ({ ...x, fresh: false })),
    ]);
    setUpdated('Updated just now');
  };
  return (
    <div className="flex w-375 flex-col overflow-hidden rounded-24 border border-secondary bg-secondary">
      <div className="flex items-baseline justify-between px-16 pt-16 pb-8">
        <h3 className="text-p1 font-medium text-primary">Activity</h3>
        <span className="text-p3 text-secondary" aria-live="polite">
          {updated}
        </span>
      </div>
      <PullToRefresh {...args} onRefresh={refresh} className="h-480" aria-label="Activity">
        <ul className="flex flex-col gap-8 px-16 pb-16">
          {rows.map((r) => (
            <li
              key={r.id}
              className={`flex items-center gap-12 rounded-16 bg-primary p-12 ${r.fresh ? 'enter-rise' : ''}`}
            >
              <Avatar name={r.name} color={r.color} size={40} />
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-p2 font-medium text-primary">{r.name}</span>
                <span className="truncate text-p3 text-secondary">{r.text}</span>
              </div>
              {r.fresh && (
                <span
                  role="img"
                  className="ms-auto size-8 shrink-0 rounded-full bg-accent enter-pop"
                  aria-label="New"
                />
              )}
            </li>
          ))}
        </ul>
      </PullToRefresh>
    </div>
  );
}

/** Pull the list down from the top: drag with the mouse, swipe down on a trackpad, or pull with a finger. Release past the ring to refresh; a new row slides in. */
export const Playground: Story = { render: (args) => <Inbox {...args} /> };

/** Figma states: pulling (ring follows the pull), ready (arrow flips), refreshing. */
export const States: Story = {
  render: () => (
    <div className="flex items-center gap-24 p-24">
      <PullToRefreshIndicator state="pulling" progress={0.6} />
      <PullToRefreshIndicator state="ready" />
      <PullToRefreshIndicator state="refreshing" />
    </div>
  ),
};

const drag = async (el: Element, distance: number) => {
  const box = el.getBoundingClientRect();
  const fire = (type: string, y: number) =>
    el.dispatchEvent(
      new TouchEvent(type, {
        bubbles: true,
        touches: type === 'touchend' ? [] : [new Touch({ identifier: 1, target: el, clientY: box.top + y })],
      }),
    );
  fire('touchstart', 10);
  for (let i = 1; i <= 5; i++) {
    fire('touchmove', 10 + (distance * i) / 5);
    await new Promise((r) => requestAnimationFrame(r));
  }
  fire('touchend', 10 + distance);
};

export const PullInteraction: Story = {
  ...Playground,
  tags: ['!dev', '!autodocs'],
  args: { onRefresh: fn(() => new Promise((r) => setTimeout(r, 100))) },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const list = canvasElement.querySelector('[aria-label="Activity"]')!;
    // A short pull springs back.
    await drag(list, 30);
    await expect(args.onRefresh).not.toHaveBeenCalled();
    await drag(list, 200);
    await expect(args.onRefresh).toHaveBeenCalledOnce();
    await expect(c.getByRole('status')).toHaveTextContent('Updating');
    await waitFor(() => expect(c.getByText('Updated just now')).toBeVisible());
    await expect(c.getByRole('status')).toBeEmptyDOMElement();
  },
};
