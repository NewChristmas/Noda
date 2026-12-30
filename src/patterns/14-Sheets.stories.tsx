import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, userEvent, waitFor } from 'storybook/test';
import { toast } from '../components/Toast/Toast';
import { AskCamera } from './screens/AskCamera';
import { AskNotifications } from './screens/AskNotifications';
import { DeleteAccount } from './screens/DeleteAccount';
import { ShareReceipt } from './screens/ShareReceipt';
import { WhatsNew } from './screens/WhatsNew';

const meta = {
  title: 'Patterns/14 Requests and sheets',
  parameters: {
    layout: 'fullscreen',
    docs: {
      story: { inline: false, iframeHeight: 780 },
      description: {
        component:
          'The app asks for something or steps in the way. It does so at the right moment, says why, and a “no” costs nothing. On a computer the sheets open as dialogs.',
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const note = (story: string) => ({ docs: { description: { story } } });

export const Notifications: Story = {
  name: '14.1 · Turn on notifications',
  parameters: note(
    'Asked after a transfer, when the answer is useful, with the very message the person will get. The system window comes only after a “yes” here.',
  ),
  render: () => <AskNotifications />,
};

export const CameraAccess: Story = {
  name: '14.2 · Camera access',
  parameters: note(
    'Says what the camera is for and what happens to the photo. The other way, a photo from the library, is here from the start.',
  ),
  render: () => <AskCamera />,
};

export const CameraDenied: Story = {
  name: '14.2a · Camera is off',
  parameters: note(
    'After a “no” the system does not ask again, so the button leads to the settings. The task can still be done with a photo.',
  ),
  render: () => <AskCamera isDenied />,
};

export const News: Story = {
  name: '14.3 · What’s new',
  parameters: note(
    'Opens by itself once after an update. Three things at most, one line each, one button. Later it is in Help.',
  ),
  render: () => <WhatsNew />,
};

export const Share: Story = {
  name: '14.4 · Share a receipt',
  parameters: note(
    'The preview is exactly what the other person sees. The card number is hidden until you decide to show it.',
  ),
  render: () => <ShareReceipt defaultOpen />,
};

export const Leaving: Story = {
  name: '14.5 · Delete the account',
  parameters: note(
    'First what has to be done, then what is lost, then the word to type. No “Are you sure?” in a loop, and 30 days to come back.',
  ),
  render: () => <DeleteAccount />,
};

// Toasts outlive a story: the next one starts without them.
const interaction = { tags: ['!dev', '!autodocs'], beforeEach: () => () => toast.clear() };
const gone = () => waitFor(() => expect(screen.queryByRole('dialog')).toBeNull(), { timeout: 3000 });

export const NotificationsInteraction: Story = {
  ...interaction,
  render: () => <AskNotifications />,
  play: async () => {
    await userEvent.click(await screen.findByRole('button', { name: 'Turn on notifications' }));
    await gone();
    await waitFor(() => expect(screen.getByText('Notifications are on')).toBeVisible());
  },
};

export const NewsInteraction: Story = {
  ...interaction,
  render: () => <WhatsNew />,
  play: async ({ canvas }) => {
    await userEvent.click(await screen.findByRole('button', { name: 'Got it' }));
    await gone();
    await userEvent.click(canvas.getByRole('button', { name: /What’s new/ }));
    await waitFor(() => expect(screen.getByRole('dialog', { name: 'What’s new' })).toBeVisible());
  },
};

export const ShareInteraction: Story = {
  ...interaction,
  render: () => <ShareReceipt defaultOpen />,
  play: async () => {
    await waitFor(() => expect(screen.getByRole('dialog')).toBeVisible());
    await expect(screen.queryByText('•• 4417')).toBeNull();
    await userEvent.click(screen.getByRole('switch', { name: 'Hide the card number' }));
    await expect(screen.getByText('•• 4417')).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Link' }));
    await gone();
    await waitFor(() => expect(screen.getByText('Link copied')).toBeVisible());
  },
};

export const LeavingInteraction: Story = {
  ...interaction,
  render: () => <DeleteAccount />,
  play: async ({ canvas }) => {
    const word = canvas.getByRole('textbox', { name: 'Type DELETE to confirm' });
    const remove = canvas.getByRole('button', { name: 'Delete account' });
    await expect(word).toBeDisabled();
    await userEvent.click(canvas.getByRole('button', { name: 'Move your money' }));
    await userEvent.type(word, 'delet');
    await expect(remove).toBeDisabled();
    await userEvent.type(word, 'e');
    await userEvent.click(remove);
    await expect(canvas.getByRole('heading', { name: 'Your account closes on January 29' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Keep my account' }));
    await expect(canvas.getByRole('heading', { name: 'Delete account' })).toBeVisible();
  },
};
