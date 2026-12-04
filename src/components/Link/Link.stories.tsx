import type { Meta, StoryObj } from '@storybook/react-vite';
import { Link, type LinkSize } from './Link';
import { ArrowUpRight, Info } from 'lucevias';

const meta = {
  title: 'Navigation/Link',
  component: Link,
  args: { children: 'Pricing', href: '#pricing', isDisabled: false, underline: false },
  argTypes: {
    size: { control: 'inline-radio', options: [undefined, 'sm', 'md', 'lg'] },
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
        <Link key={size} size={size} href="#docs">Open docs<Link.Icon><ArrowUpRight /></Link.Icon></Link>
      ))}
    </div>
  ),
};

export const WithIcons: Story = {
  args: { children: <><Link.Icon><Info /></Link.Icon>Open docs<Link.Icon><ArrowUpRight /></Link.Icon></>, href: 'https://example.com', target: '_blank', rel: 'noreferrer' },
};

export const Inline: Story = {
  render: () => (
    <p className="max-w-320 text-p2">
      See the <Link href="#policy" underline>pricing policy</Link> for details.
    </p>
  ),
};

export const Disabled: Story = { args: { isDisabled: true } };
