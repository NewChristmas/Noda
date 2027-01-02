import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChartBar, Compass, GlobeSimple, PencilSimple } from 'lucevias';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { Avatar } from '../Avatar/Avatar';
import { Lanes, type Lane, type LanesHandoff } from './Lanes';

/** A time of January 4, 2027. */
const at = (hour: number, minute: number, second = 0) => new Date(Date.UTC(2027, 0, 4, hour, minute, second));

const team: Lane[] = [
  {
    id: 'aleksey',
    name: 'Aleksey Kolesnikov',
    avatar: <Avatar size={24} name="Aleksey Kolesnikov" />,
    items: [
      { id: 'brief', label: 'Writing the brief', start: at(10, 0), end: at(10, 5) },
      {
        id: 'answer',
        label: 'Which currency to use',
        start: at(10, 42),
        status: 'waiting',
        detail: 'Two price lists are in euros, the rest in dollars',
      },
    ],
  },
  {
    id: 'lead',
    name: 'Research lead',
    avatar: <Avatar size={24} icon={<Compass />} color="blue" />,
    items: [
      { id: 'split', label: 'Splitting the work', start: at(10, 5), end: at(10, 11) },
      { id: 'review', label: 'Checking the sources', start: at(10, 31), end: at(10, 42) },
    ],
  },
  {
    id: 'prices',
    name: 'Price finder',
    avatar: <Avatar size={24} icon={<GlobeSimple />} color="teal" />,
    items: [
      { id: 'pages', label: 'Opening 12 pricing pages', start: at(10, 11), end: at(10, 31) },
      {
        id: 'retry',
        label: 'Opening the last page again',
        start: at(10, 34),
        end: at(10, 38),
        status: 'error',
        detail: 'The page asks to sign in',
      },
    ],
  },
  {
    id: 'data',
    name: 'Data keeper',
    avatar: <Avatar size={24} icon={<ChartBar />} color="orange" />,
    items: [{ id: 'tables', label: 'Comparing May and June', start: at(10, 11), status: 'running' }],
  },
  {
    id: 'writer',
    name: 'Writer',
    avatar: <Avatar size={24} icon={<PencilSimple />} color="purple" />,
    items: [{ id: 'draft', label: 'Writing the report', start: at(10, 55), end: at(11, 10), status: 'planned' }],
  },
];

const handoffs: LanesHandoff[] = [
  { from: 'brief', to: 'split' },
  { from: 'split', to: 'pages' },
  { from: 'split', to: 'tables' },
  { from: 'pages', to: 'review' },
  { from: 'review', to: 'answer' },
];

const meta = {
  title: 'AI/Lanes',
  component: Lanes,
  parameters: { layout: 'padded' },
  args: { 'aria-label': 'Market report', lanes: team, handoffs, now: at(10, 48), timeZone: 'UTC' },
  argTypes: {
    lanes: { control: false },
    handoffs: { control: false },
    now: { control: false },
    start: { control: false },
    end: { control: false },
    timeZone: { control: 'text' },
    minTimeWidth: { control: 'number' },
  },
  // As wide as an app's content: without a width the docs page would shrink it.
  decorators: [
    (Story) => (
      <div className="mx-auto w-960 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Lanes>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** On a phone the names stand over the time, and the time scrolls. It opens at the current moment. */
export const Narrow: Story = {
  decorators: [
    (Story) => (
      <div className="mx-auto w-full max-w-360">
        <Story />
      </div>
    ),
  ],
};

/** The start of a day in UTC. */
const day = (month: number, date: number) => new Date(Date.UTC(2027, month - 1, date));

/** The same component for weeks: the axis takes days, weeks or months by itself. */
export const Weeks: Story = {
  args: {
    'aria-label': 'Mobile app, first quarter',
    now: new Date(Date.UTC(2027, 0, 27, 12)),
    lanes: [
      {
        id: 'design',
        name: 'Design',
        items: [
          { id: 'flows', label: 'Payment flows', start: day(1, 4), end: day(1, 16) },
          { id: 'screens', label: 'Screens for tablets', start: day(1, 18), end: day(2, 6), status: 'running' },
          { id: 'icons', label: 'New icons', start: day(1, 25), end: day(2, 13), status: 'running' },
        ],
      },
      {
        id: 'mobile',
        name: 'Mobile',
        items: [
          { id: 'payments', label: 'Payments', start: day(1, 18), end: day(2, 13), status: 'running' },
          { id: 'tablets', label: 'Tablets', start: day(2, 15), end: day(3, 6), status: 'planned' },
        ],
      },
      {
        id: 'legal',
        name: 'Legal',
        items: [
          {
            id: 'terms',
            label: 'Terms of payments',
            start: day(1, 18),
            end: day(2, 6),
            status: 'waiting',
            detail: 'The bank has not answered yet',
          },
        ],
      },
      {
        id: 'release',
        name: 'Release',
        items: [{ id: 'beta', label: 'Open beta', start: day(3, 8), end: day(3, 20), status: 'planned' }],
      },
    ],
    handoffs: [
      { from: 'flows', to: 'payments' },
      { from: 'screens', to: 'tablets' },
      { from: 'tablets', to: 'beta' },
    ],
  },
};

/** Work that goes on at the same time stands one under another, and the lane grows. */
export const Parallel: Story = {
  args: {
    'aria-label': 'Translation',
    now: at(10, 2, 40),
    handoffs: [
      { from: 'glossary', to: 'german' },
      { from: 'glossary', to: 'french' },
      { from: 'glossary', to: 'spanish' },
      { from: 'german', to: 'check' },
    ],
    lanes: [
      {
        id: 'translator',
        name: 'Translator',
        avatar: <Avatar size={24} icon={<PencilSimple />} color="purple" />,
        items: [
          { id: 'glossary', label: 'Glossary', start: at(10, 0), end: at(10, 0, 35) },
          { id: 'german', label: 'German', start: at(10, 0, 38), end: at(10, 1, 50) },
          { id: 'french', label: 'French', start: at(10, 0, 38), status: 'running' },
          { id: 'spanish', label: 'Spanish', start: at(10, 0, 50), end: at(10, 1, 30), status: 'paused' },
        ],
      },
      {
        id: 'editor',
        name: 'Editor',
        avatar: <Avatar size={24} icon={<Compass />} color="blue" />,
        items: [{ id: 'check', label: 'Checking the German text', start: at(10, 1, 55) }],
      },
    ],
  },
};

const bar = (canvas: ReturnType<typeof within>, name: RegExp) => canvas.getByRole('button', { name });

/** Waits like a person does. Without it the tooltip gets a new place on every frame, which the motion check takes for an animation. */
const press = async (key: string) => {
  await userEvent.keyboard(key);
  await new Promise((done) => setTimeout(done, 100));
};

export const KeyboardInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onAction: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    // One stop for Tab, then the arrows.
    await userEvent.tab();
    await expect(bar(canvas, /^Writing the brief/)).toHaveFocus();
    await expect(bar(canvas, /^Writing the brief/)).toHaveAccessibleName(
      'Writing the brief, Done, 10:00 – 10:05 AM, To Research lead',
    );
    const tooltip = await screen.findByRole('tooltip');
    await expect(tooltip).toHaveTextContent('5 min');

    await press('{ArrowRight}');
    await expect(bar(canvas, /^Which currency/)).toHaveFocus();
    await expect(bar(canvas, /^Which currency/)).toHaveAccessibleName(
      'Which currency to use, Waiting for an answer, 10:42 AM – now, Two price lists are in euros, the rest in dollars, From Research lead',
    );
    // The closest in time, not the first one.
    await press('{ArrowDown}');
    await expect(bar(canvas, /^Checking the sources/)).toHaveFocus();
    await press('{Home}');
    await expect(bar(canvas, /^Splitting/)).toHaveFocus();
    await press('{End}');
    await press('{ArrowUp}');
    await press('{ArrowUp}');
    await expect(bar(canvas, /^Which currency/)).toHaveFocus();

    await press('{Escape}');
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull());
    await press('{Enter}');
    await expect(args.onAction).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'answer' }));

    await userEvent.tab();
    await expect(canvasElement).not.toContainElement(document.activeElement as HTMLElement);
    await userEvent.tab({ shift: true });
    await expect(bar(canvas, /^Which currency/)).toHaveFocus();
  },
};

export const PointerInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const middle = (el: Element) => {
      const { left, width } = el.getBoundingClientRect();
      return left + width / 2;
    };
    for (const name of [/^Opening 12/, /^Checking/]) {
      await userEvent.hover(bar(canvas, name));
      const tooltip = await screen.findByRole('tooltip');
      await waitFor(() => expect(Math.abs(middle(tooltip) - middle(bar(canvas, name)))).toBeLessThan(2));
    }
    await expect(screen.getByRole('tooltip')).toHaveTextContent('From Price finder');
    await userEvent.unhover(bar(canvas, /^Checking/));
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull());
  },
};

export const LiveInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => {
    const start = Date.now() - 30_000;
    return (
      <Lanes
        aria-label="Live"
        start={start}
        end={start + 60_000}
        lanes={[{ id: 'a', name: 'Searcher', items: [{ id: 'search', label: 'Searching', start }] }]}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const search = await within(canvasElement).findByRole('button', { name: /^Searching, In progress/ });
    const width = search.getBoundingClientRect().width;
    await waitFor(() => expect(search.getBoundingClientRect().width).toBeGreaterThan(width + 5));
    // The line of the current time stands at the end of the work that goes on.
    const line = canvasElement.querySelector('[data-lanes-now]')!.getBoundingClientRect();
    await expect(Math.abs(line.left + 1 - search.getBoundingClientRect().right)).toBeLessThan(3);
  },
};

export const ScrollInteraction: Story = {
  ...Narrow,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const frame = canvas.getByRole('group', { name: 'Market report' }).getBoundingClientRect();
    const line = () => canvasElement.querySelector('[data-lanes-now]')!.getBoundingClientRect();
    await waitFor(() => expect(line().left).toBeLessThan(frame.right));
    await expect(line().left).toBeGreaterThan(frame.left);
    // The names stay in view.
    await expect(canvas.getByText('Writer').getBoundingClientRect().left).toBeGreaterThan(frame.left);
    await userEvent.tab();
    await waitFor(() =>
      expect(bar(canvas, /^Writing the brief/).getBoundingClientRect().left).toBeGreaterThanOrEqual(frame.left),
    );
    // The browser scrolled to the item, and a scroll closes a tooltip. This one has to come back, next to the item.
    await new Promise((done) => setTimeout(done, 300));
    const box = bar(canvas, /^Writing the brief/).getBoundingClientRect();
    const tooltip = (await screen.findByRole('tooltip')).getBoundingClientRect();
    await expect(tooltip.left).toBeLessThan(box.right);
    await expect(tooltip.right).toBeGreaterThan(box.left);
  },
};
