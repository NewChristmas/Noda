import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { MagnifyingGlass } from 'lucevias';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Avatar } from '../Avatar/Avatar';
import { EmptyState } from '../EmptyState/EmptyState';
import { IconButton } from '../IconButton/IconButton';
import { PullToSearch } from './PullToSearch';

const people = [
  'Anna Kuznetsova',
  'Boris Lebedev',
  'Clara Novak',
  'Daniel Weber',
  'Elena Sokolova',
  'Felix Braun',
  'Grace Miller',
  'Hugo Martin',
  'Irina Orlova',
  'Jonas Fischer',
];

const People = ({ query }: { query: string }) => {
  const found = people.filter((name) => name.toLowerCase().includes(query.trim().toLowerCase()));
  if (!found.length)
    return <EmptyState title="No one found" description={`Nobody matches “${query}”.`} className="py-32" />;
  return (
    <ul className="m-0 flex list-none flex-col px-16 py-8">
      {found.map((name) => (
        <li key={name} className="flex items-center gap-12 border-b border-secondary py-12 last:border-none">
          <Avatar name={name} size={40} />
          <span className="min-w-0 truncate text-p2 font-medium text-primary">{name}</span>
        </li>
      ))}
    </ul>
  );
};

const meta = {
  title: 'Forms/Pull to Search',
  component: PullToSearch,
  args: { variant: 'filled', placeholder: 'Search people', threshold: 56, desktop: true, 'aria-label': 'People' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['filled', 'outline'] },
    threshold: { control: { type: 'range', min: 40, max: 120, step: 4 } },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="w-[360px] max-w-full overflow-hidden rounded-24 border border-secondary bg-primary">
        <Story />
      </div>
    ),
  ],
  render: function Render(args) {
    const [query, setQuery] = useState(args.defaultValue ?? '');
    return (
      <PullToSearch
        {...args}
        value={query}
        onChange={(next) => {
          setQuery(next);
          args.onChange?.(next);
        }}
        className="h-440"
      >
        <People query={query} />
      </PullToSearch>
    );
  },
} satisfies Meta<typeof PullToSearch>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Pull the list down from the top: with a finger, a mouse drag or a trackpad swipe. Let go once the drop gets wider. */
export const Playground: Story = {};

export const Open: Story = { args: { defaultOpen: true } };

/** A visible button next to the title opens the same search, for people who don't know the gesture. */
export const WithButton: Story = {
  render: function WithButton(args) {
    const [query, setQuery] = useState('');
    const [isOpen, setOpen] = useState(false);
    return (
      <>
        <div className="flex h-56 items-center justify-between ps-16 pe-8">
          <h2 className="m-0 font-heading text-h4 text-primary">People</h2>
          <IconButton
            variant="ghost"
            aria-label={isOpen ? 'Close search' : 'Open search'}
            icon={<MagnifyingGlass aria-hidden />}
            onPress={() => setOpen(!isOpen)}
          />
        </div>
        <PullToSearch
          {...args}
          value={query}
          onChange={setQuery}
          isOpen={isOpen}
          onOpenChange={setOpen}
          className="h-384"
        >
          <People query={query} />
        </PullToSearch>
      </>
    );
  },
};

const drag = async (el: Element, distance: number) => {
  const fire = (type: string, y: number) =>
    el.dispatchEvent(
      new TouchEvent(type, {
        bubbles: true,
        cancelable: true,
        touches: type === 'touchend' ? [] : [new Touch({ identifier: 1, target: el, clientY: y })],
      }),
    );
  fire('touchstart', 100);
  for (let i = 1; i <= 5; i++) {
    fire('touchmove', 100 + (distance * i) / 5);
    await new Promise((r) => requestAnimationFrame(r));
  }
  fire('touchend', 100 + distance);
};

export const PullInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn(), onOpenChange: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const list = c.getByRole('region', { name: 'People' });
    // A short pull springs back.
    await drag(list, 30);
    await expect(args.onOpenChange).not.toHaveBeenCalled();
    await drag(list, 200);
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true);
    const field = c.getByRole('searchbox');
    await expect(field).toHaveFocus();
    await userEvent.keyboard('clara');
    await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(1));
    // Escape clears first and closes second; the focus stays in the list.
    await userEvent.keyboard('{Escape}');
    await expect(field).toHaveValue('');
    await expect(args.onOpenChange).toHaveBeenCalledTimes(1);
    await userEvent.keyboard('{Escape}');
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
    await expect(list).toHaveFocus();
  },
};

export const KeyboardInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    c.getByRole('region', { name: 'People' }).focus();
    await userEvent.keyboard('/');
    const field = c.getByRole('searchbox');
    await expect(field).toHaveFocus();
    // The slash opens the search and is not typed; inside the field it is a character like any other.
    await expect(field).toHaveValue('');
    await userEvent.keyboard('a/');
    await expect(field).toHaveValue('a/');
    await userEvent.click(c.getByRole('button', { name: 'Cancel' }));
    await expect(args.onChange).toHaveBeenLastCalledWith('');
    // Closed, it is out of reach for the keyboard and screen readers.
    await expect(field.closest('[inert]')).not.toBeNull();
    // The button for the keyboard and screen readers.
    c.getByRole('button', { name: 'Search' }).focus();
    await userEvent.keyboard('{Enter}');
    await expect(field).toHaveFocus();
  },
};
