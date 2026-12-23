import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowUpRight, Bell, Heart, Plus, Repeat, ShareNetwork } from 'lucevias';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import placeholder from '../../../.storybook/assets/placeholder.jpg';
import { Avatar } from '../Avatar/Avatar';
import { BalanceCard } from '../BalanceCard/BalanceCard';
import { HomeHeader } from '../HomeHeader/HomeHeader';
import { IconButton } from '../IconButton/IconButton';
import { QuickAction, QuickActions } from '../QuickActions/QuickActions';
import { SearchField } from '../SearchField/SearchField';
import { CollapsingHeader } from './CollapsingHeader';

const days = [
  ['Reykjavík', 'Harbour walk and the old town'],
  ['Golden Circle', 'Geysers, a waterfall and a crater lake'],
  ['Vík', 'Black sand beach before sunset'],
  ['Glacier lagoon', 'A boat between the icebergs'],
  ['East fjords', 'Fishing villages along the coast'],
  ['Mývatn', 'Hot springs and lava fields'],
  ['Akureyri', 'Whale watching in the morning'],
  ['Snæfellsnes', 'The last loop around the peninsula'],
  ['Flight home', 'From Keflavík at 16:40'],
];

const rows = (items: string[][]) => (
  <ul className="m-0 flex list-none flex-col px-16 py-8">
    {items.map(([title, text]) => (
      <li key={title} className="flex flex-col gap-4 border-b border-secondary py-16 last:border-none">
        <span className="text-p2 font-medium text-primary">{title}</span>
        <span className="text-p3 text-secondary">{text}</span>
      </li>
    ))}
  </ul>
);

const buttons = (variant: 'glass' | 'ghost') => (
  <>
    <IconButton variant={variant} aria-label="Save" icon={<Heart aria-hidden />} />
    <IconButton variant={variant} aria-label="Share" icon={<ShareNetwork aria-hidden />} />
  </>
);

const meta = {
  title: 'Layout/Collapsing Header',
  component: CollapsingHeader,
  args: {
    title: 'Nine days in Iceland',
    eyebrow: 'Trip, June 12 to 20',
    media: <img src={placeholder} alt="" />,
    height: 280,
    onBack: () => {},
    backLabel: 'Back to trips',
    actions: buttons('glass'),
    children: rows(days),
  },
  argTypes: {
    title: { control: 'text' },
    eyebrow: { control: 'text' },
    barTitle: { control: 'text' },
    height: { control: { type: 'range', min: 160, max: 400, step: 8 } },
    media: { control: false },
    header: { control: false },
    actions: { control: false },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <section
        aria-label="Screen"
        tabIndex={0}
        className="h-[560px] w-[360px] max-w-full overflow-y-auto rounded-24 border border-secondary bg-primary"
      >
        <Story />
      </section>
    ),
  ],
} satisfies Meta<typeof CollapsingHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Scroll the page: the picture moves away slower than the text, and the title settles in the bar. */
export const Playground: Story = {};

export const WithoutMedia: Story = {
  args: { media: undefined, eyebrow: undefined, title: 'Trips', onBack: undefined, actions: buttons('ghost') },
};

/** Any header can collapse. The bar keeps the one number people come for. */
export const HomeScreen: Story = {
  args: {
    title: 'Total balance',
    barTitle: '$12,600.78',
    onBack: undefined,
    actions: <IconButton variant="ghost" aria-label="Notifications" icon={<Bell aria-hidden />} />,
    header: (
      <HomeHeader
        startContent={<Avatar name="Anna Kuznetsova" />}
        search={<SearchField variant="glass" placeholder="Search" />}
        actions={<IconButton variant="glass" aria-label="Notifications" icon={<Bell aria-hidden />} />}
      >
        <BalanceCard variant="plain" title="Total balance" value={12600.78} currency="USD" locale="en-US">
          <QuickActions glass aria-label="Account actions">
            <QuickAction icon={<Plus />}>Top up</QuickAction>
            <QuickAction icon={<ArrowUpRight />}>Send</QuickAction>
            <QuickAction icon={<Repeat />}>Exchange</QuickAction>
          </QuickActions>
        </BalanceCard>
      </HomeHeader>
    ),
    children: rows([
      ['Coffee Lab', '−$4.50, today'],
      ['Salary', '+$3,200.00, yesterday'],
      ['Grocery store', '−$62.18, yesterday'],
      ['Taxi', '−$14.00, December 20'],
      ['Pharmacy', '−$9.99, December 20'],
      ['Cinema', '−$24.00, December 19'],
      ['Bookshop', '−$31.40, December 18'],
      ['Gym', '−$45.00, December 17'],
    ]),
  },
};

export const CollapseInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onBack: fn(), onCollapsedChange: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const screen = c.getByRole('region', { name: 'Screen' });
    const barTitle = canvasElement.querySelector('.noda-collapsing-header-bar-title')!;
    await expect(barTitle).not.toBeVisible();
    await expect(args.onCollapsedChange).not.toHaveBeenCalled();
    screen.scrollTop = 400;
    await waitFor(() => expect(args.onCollapsedChange).toHaveBeenLastCalledWith(true));
    await waitFor(() => expect(barTitle).toBeVisible());
    // The bar stays at the top of the screen, and its buttons work there.
    const back = c.getByRole('button', { name: 'Back to trips' });
    await expect(back.getBoundingClientRect().top - screen.getBoundingClientRect().top).toBeLessThan(12);
    await userEvent.click(back);
    await expect(args.onBack).toHaveBeenCalledOnce();
    // One heading for screen readers, large or small.
    await expect(c.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    screen.scrollTop = 0;
    await waitFor(() => expect(args.onCollapsedChange).toHaveBeenLastCalledWith(false));
  },
};

export const OwnHeaderInteraction: Story = {
  ...HomeScreen,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const screen = c.getByRole('region', { name: 'Screen' });
    // The hidden bar does not double the buttons of the header or cover them.
    const bell = c.getAllByRole('button', { name: 'Notifications' }).filter((el) => !el.closest('[inert]'))[0];
    const box = bell.getBoundingClientRect();
    await expect(bell.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))).toBe(true);
    screen.scrollTop = 500;
    await waitFor(() => expect(c.getByText('$12,600.78', { selector: '[aria-hidden]' })).toBeVisible());
  },
};
