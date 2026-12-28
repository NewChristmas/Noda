import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { NoAccess } from './screens/NoAccess';
import { NotFound } from './screens/NotFound';
import { ServerDown } from './screens/ServerDown';

const meta = {
  title: 'Patterns/10 Error pages',
  parameters: {
    layout: 'fullscreen',
    docs: {
      story: { inline: false, iframeHeight: 780 },
      description: {
        component:
          'When the whole page is missing, not one card on it (for that, see 5.3). Each page says what happened in plain words and offers a way on. Error numbers mean nothing to most people, so they are not here.',
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const note = (story: string) => ({ docs: { description: { story } } });

export const Missing: Story = {
  name: '10.1 · Page not found',
  parameters: note(
    'The sidebar on a computer and the tabs on a phone stay, so the person is still in the app. It is not red: nothing is broken.',
  ),
  render: () => <NotFound />,
};

export const Forbidden: Story = {
  name: '10.2 · No access',
  parameters: note(
    'Names the page and who can open it, and sends the request without a letter to support. The account is on the screen, because a wrong account is a common reason to end up here.',
  ),
  render: () => <NoAccess />,
};

export const Unavailable: Story = {
  name: '10.3 · Server unavailable',
  parameters: note(
    'No navigation here: no section would open. The page tries again by itself, waits longer after each failure, and first answers the main worry, that the money is safe.',
  ),
  render: () => <ServerDown />,
};

const home = fn();
const retry = fn(async () => false);
const interaction = {
  tags: ['!dev', '!autodocs'],
  beforeEach: () => {
    home.mockClear();
    retry.mockClear();
  },
};

export const ForbiddenInteraction: Story = {
  ...interaction,
  render: () => <NoAccess onHome={home} />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Ask for access' }));
    const next = await canvas.findByRole('button', { name: 'Go to Home' }, { timeout: 3000 });
    await expect(canvas.getByRole('heading', { name: 'Request sent' })).toBeVisible();
    await expect(next).toHaveFocus();
    await userEvent.click(next);
    await expect(home).toHaveBeenCalledTimes(1);
  },
};

export const UnavailableInteraction: Story = {
  ...interaction,
  render: () => <ServerDown retry={retry} />,
  play: async ({ canvas }) => {
    const again = canvas.getByRole('button', { name: 'Try again' });
    await userEvent.click(again);
    await expect(await canvas.findByRole('heading', { name: 'Still not working' })).toBeVisible();
    await expect(canvas.getByText(/^(1:00|0:59)$/)).toBeVisible();
    await userEvent.click(again);
    await waitFor(() => expect(canvas.getByText(/^(2:00|1:59)$/)).toBeVisible());
    await expect(retry).toHaveBeenCalledTimes(2);
  },
};
