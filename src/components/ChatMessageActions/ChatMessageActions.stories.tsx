import type { Meta, StoryObj } from '@storybook/react-vite';
import { opened } from '../../../.storybook/opened';
import { expect, userEvent, within } from 'storybook/test';
import { MenuItem } from '../Menu/Menu';
import { ChatMessageActions } from './ChatMessageActions';

const more = (
  <>
    <MenuItem id="branch">Branch in new chat</MenuItem>
    <MenuItem id="report" color="danger">
      Report
    </MenuItem>
  </>
);

const meta = {
  title: 'AI/Chat Message Actions',
  component: ChatMessageActions,
  args: {
    variant: 'full',
    defaultRating: null,
    copyText: 'Use a streaming route on the server.',
    showRetry: true,
    showShare: true,
    moreItems: more,
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['full', 'minimal'] },
    rating: { control: 'inline-radio', options: [undefined, null, 'up', 'down'] },
    copied: { control: 'boolean' },
    moreItems: { control: false },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="min-h-48 p-16">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ChatMessageActions>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Minimal: Story = { args: { variant: 'minimal' } };
export const Liked: Story = { args: { rating: 'up' } };
export const Disliked: Story = { args: { rating: 'down' } };
export const Copied: Story = { args: { copied: true } };

export const Interaction: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'Copy' }));
    await expect(c.getByRole('button', { name: 'Copied' })).toBeVisible();
    const up = c.getByRole('button', { name: 'Good response' });
    await userEvent.click(up);
    await expect(up).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(up);
    await expect(up).toHaveAttribute('aria-pressed', 'false');
  },
};

/** Test-only: ends with the "More" menu open, for the axe check. */
export const MoreOpenInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'More actions' }));
    const menu = await opened('menu', 'More actions');
    await expect(within(menu).getByRole('menuitem', { name: 'Report' })).toBeVisible();
  },
};
