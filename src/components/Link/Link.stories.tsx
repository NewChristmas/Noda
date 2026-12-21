import type { Meta, StoryObj } from '@storybook/react-vite';
import { Link, type LinkSize } from './Link';
import { ArrowUpRight, Info } from 'lucevias';
import { expect, fn, userEvent, within } from 'storybook/test';

const meta = {
  title: 'Navigation/Link',
  component: Link,
  args: { children: 'Pricing', href: '#pricing', isDisabled: false, underline: false, hoverEffect: 'roll' },
  argTypes: {
    underline: { control: 'inline-radio', options: [false, true, 'animated'] },
    size: { control: 'inline-radio', options: [undefined, 'sm', 'md', 'lg'] },
    hoverEffect: { control: 'inline-radio', options: ['none', 'roll'] },
    href: { control: 'text' },
    target: { control: 'text' },
    rel: { control: 'text' },
  },
} satisfies Meta<typeof Link>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-24">
      {(['sm', 'md', 'lg'] as LinkSize[]).map((size) => (
        <Link key={size} size={size} href="#docs">
          Open docs
          <Link.Icon>
            <ArrowUpRight />
          </Link.Icon>
        </Link>
      ))}
    </div>
  ),
};

export const WithIcons: Story = {
  args: {
    children: (
      <>
        <Link.Icon>
          <Info />
        </Link.Icon>
        Open docs
        <Link.Icon>
          <ArrowUpRight />
        </Link.Icon>
      </>
    ),
    href: 'https://example.com',
    target: '_blank',
    rel: 'noreferrer',
  },
};

export const Inline: Story = {
  render: () => (
    <p className="max-w-320 text-p2">
      See the{' '}
      <Link href="#policy" underline>
        pricing policy
      </Link>{' '}
      for details.
    </p>
  ),
};

export const Disabled: Story = { args: { isDisabled: true } };

/** Navigation and footer links: the underline is drawn from left to right on hover and leaves to the right. */
export const AnimatedUnderline: Story = {
  render: () => (
    <nav aria-label="Footer" className="flex items-center gap-24">
      {['Pricing', 'Docs', 'Changelog', 'Contact'].map((l) => (
        <Link key={l} href={`#${l.toLowerCase()}`} underline="animated" size="md">
          {l}
        </Link>
      ))}
    </nav>
  ),
};

/** Menus and headers: on hover the letters roll up one by one and the same word rolls in from below. Text labels only. */
export const RollOnHover: Story = {
  render: () => (
    <nav aria-label="Main" className="flex items-center gap-24">
      {['Pricing', 'Docs', 'Changelog', 'Contact'].map((l) => (
        <Link key={l} href={`#${l.toLowerCase()}`} hoverEffect="roll" size="md">
          {l}
        </Link>
      ))}
    </nav>
  ),
};

export const LinkInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onPress: fn() },
  play: async ({ canvasElement, args }) => {
    const link = within(canvasElement).getByRole('link', { name: /Pricing/ });
    await expect(link).toHaveAttribute('href', '#pricing');
    await userEvent.click(link);
    await expect(args.onPress).toHaveBeenCalledTimes(1);
  },
};
