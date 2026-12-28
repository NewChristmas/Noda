import type { Meta, StoryObj } from '@storybook/react-vite';
import { opened } from '../../../.storybook/opened';
import { expect, userEvent, within } from 'storybook/test';
import { House } from 'lucevias';
import { MenuItem } from '../Menu/Menu';
import { Breadcrumbs } from './Breadcrumbs';

const meta = {
  title: 'Navigation/Breadcrumbs',
  component: Breadcrumbs,
  args: { size: 'md', separator: 'chevron', 'aria-label': 'Breadcrumb' },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    separator: { control: 'inline-radio', options: ['chevron', 'slash'] },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="min-h-200 p-16">
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { story: { inline: false, iframeHeight: 280 } } },
} satisfies Meta<typeof Breadcrumbs>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Breadcrumbs {...args}>
      <Breadcrumbs.Item href="#home" startContent={<House />}>
        Home
      </Breadcrumbs.Item>
      <Breadcrumbs.Item href="#accounts">Accounts</Breadcrumbs.Item>
      <Breadcrumbs.Item>Current account</Breadcrumbs.Item>
    </Breadcrumbs>
  ),
};

/** Test-only: runs the interaction of Playground; hidden from the sidebar and docs. */
export const PlaygroundInteraction: Story = {
  ...Playground,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole('navigation', { name: 'Breadcrumb' });
    await expect(nav.querySelectorAll('[aria-current="page"]')).toHaveLength(1);
    await expect(nav.querySelectorAll('li')[2].querySelector('[aria-current="page"]')).not.toBeNull();
  },
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-16">
      {(['md', 'sm'] as const).map((size) => (
        <Breadcrumbs key={size} {...args} size={size} aria-label={`Breadcrumb ${size}`}>
          <Breadcrumbs.Item href="#home">Home</Breadcrumbs.Item>
          <Breadcrumbs.Item href="#accounts">Accounts</Breadcrumbs.Item>
          <Breadcrumbs.Item>Current account</Breadcrumbs.Item>
        </Breadcrumbs>
      ))}
    </div>
  ),
};

export const Slash: Story = { ...Playground, args: { separator: 'slash' } };

/** Long trail: keep the first and last two, collapse the middle. */
export const Collapsed: Story = {
  render: (args) => (
    <Breadcrumbs {...args}>
      <Breadcrumbs.Item href="#home">Home</Breadcrumbs.Item>
      <Breadcrumbs.Ellipsis>
        <MenuItem href="#accounts">Accounts</MenuItem>
        <MenuItem href="#cards">Cards</MenuItem>
      </Breadcrumbs.Ellipsis>
      <Breadcrumbs.Item href="#limits">Limits</Breadcrumbs.Item>
      <Breadcrumbs.Item>Daily limit</Breadcrumbs.Item>
    </Breadcrumbs>
  ),
};

/** Test-only: ends with the hidden levels open, for the axe check. */
export const CollapsedOpenInteraction: Story = {
  ...Collapsed,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Show more levels' }));
    const menu = await opened('menu');
    await expect(within(menu).getByRole('menuitem', { name: 'Cards' })).toBeVisible();
  },
};
