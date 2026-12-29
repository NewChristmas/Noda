import type { Meta, StoryObj } from '@storybook/react-vite';
import { Link as AriaLink } from 'react-aria-components';
import { Avatar } from '../Avatar/Avatar';
import { Button } from '../Button/Button';
import placeholder from '../../../.storybook/assets/placeholder.jpg';
import { HoverCard } from './HoverCard';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';

const meta = {
  title: 'Overlays/Hover Card',
  component: HoverCard.Content,
  args: { placement: 'bottom', showArrow: true, children: null },
  argTypes: {
    placement: { control: 'inline-radio', options: ['top', 'bottom', 'left', 'right'] },
    showArrow: { control: 'boolean' },
    children: { control: false },
  },
  decorators: [
    // The trigger stands opposite to the card, so the card has room in a frame of any size.
    (Story, { args }) => (
      <div
        className={`flex min-h-320 justify-center px-64 py-32 ${args.placement === 'top' ? 'items-end' : args.placement === 'bottom' ? 'items-start' : 'items-center'}`}
      >
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { story: { inline: false, iframeHeight: 360 } } },
} satisfies Meta<typeof HoverCard.Content>;
export default meta;
type Story = StoryObj<typeof meta>;

const linkClass =
  'cursor-default rounded-4 text-p2 font-medium text-primary underline outline-none data-focus-visible:focus-ring';

const profile = (
  <div className="flex flex-col gap-12">
    <div className="flex items-start gap-12">
      <Avatar name="Aleksey Kolesnikov" size={48} />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-p1 font-medium text-primary">Aleksey Kolesnikov</span>
        <span className="text-p3 text-secondary">@aleksey.k</span>
      </div>
      <Button size="sm" variant="secondary">
        Follow
      </Button>
    </div>
    <p className="text-p2 text-primary">Product designer at Perfect Bank. Writes about money and interfaces.</p>
    <div className="flex gap-16 text-p3 text-secondary">
      <span>
        <b className="font-medium text-primary">128</b> Following
      </span>
      <span>
        <b className="font-medium text-primary">2.4K</b> Followers
      </span>
    </div>
  </div>
);

const link = (
  // The picture is 8 px from the edges of the card, and its corners follow the corners of the card.
  <div className="flex flex-col gap-16">
    <div className="-mx-8 -mt-8 h-120 overflow-hidden rounded-[max(0px,calc(var(--shape-hover-card-container)-8px))]">
      <img src={placeholder} alt="" className="size-full object-cover" />
    </div>
    <div className="flex flex-col gap-4">
      <span className="text-p3 text-secondary">perfectbank.ru</span>
      <span className="text-p1 font-medium text-primary">Cashback rules for November</span>
      <span className="text-p2 text-secondary">
        Which categories pay 5 %, how the limit works and when the money arrives.
      </span>
    </div>
  </div>
);

export const Playground: Story = {
  render: (args) => (
    <HoverCard>
      <AriaLink href="#aleksey" className={linkClass}>
        @aleksey.k
      </AriaLink>
      <HoverCard.Content {...args}>{profile}</HoverCard.Content>
    </HoverCard>
  ),
};

/** Open on render, for docs and visual tests. */
const open = (content: React.ReactNode, label: string): Story => ({
  render: (args) => (
    <HoverCard defaultOpen>
      <AriaLink href="#trigger" className={linkClass}>
        {label}
      </AriaLink>
      <HoverCard.Content {...args}>{content}</HoverCard.Content>
    </HoverCard>
  ),
});

export const Profile: Story = open(profile, '@aleksey.k');
export const LinkPreview: Story = open(link, 'perfectbank.ru');
export const Top: Story = { ...open(profile, '@aleksey.k'), args: { placement: 'top' } };
export const Left: Story = { ...open(profile, '@aleksey.k'), args: { placement: 'left' } };
export const Right: Story = { ...open(profile, '@aleksey.k'), args: { placement: 'right' } };
export const NoArrow: Story = { ...open(profile, '@aleksey.k'), args: { showArrow: false } };

export const NoScrollInteraction: Story = {
  ...LinkPreview,
  tags: ['!dev', '!autodocs'],
  play: async () => {
    // With too little room on both sides React Aria caps the height; the card still shows all of itself.
    const card = (await screen.findByText('Cashback rules for November')).closest<HTMLElement>('[data-surface]')!;
    card.style.maxHeight = '100px';
    const scrolled = [...card.querySelectorAll('div')].filter(
      (el) => getComputedStyle(el).overflowY === 'auto' && el.scrollHeight > el.clientHeight,
    );
    await expect(scrolled).toHaveLength(0);
    card.style.maxHeight = '';
  },
};

export const HoverCardInteraction: Story = {
  ...Playground,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: '@aleksey.k' });
    // Keyboard focus opens the card after the delay; moving focus away closes it.
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await screen.findByRole('button', { name: 'Follow' }, { timeout: 3000 });
    link.blur();
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Follow' })).toBeNull(), { timeout: 3000 });
  },
};
