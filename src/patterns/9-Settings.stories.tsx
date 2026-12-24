import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, userEvent, waitFor } from 'storybook/test';
import { toast } from '../components/Toast/Toast';
import { Appearance, themes, useAppTheme } from './screens/Appearance';
import { NotificationSettings } from './screens/NotificationSettings';
import { PersonalInfo } from './screens/PersonalInfo';
import { Profile } from './screens/Profile';
import { Security } from './screens/Security';
import { Settings, type SettingsPage } from './screens/Settings';

const meta = {
  title: 'Patterns/9 Profile and settings',
  parameters: {
    layout: 'fullscreen',
    docs: {
      story: { inline: false, iframeHeight: 780 },
      description: {
        component:
          'Rows in card islands, grouped by meaning. A switch acts at once; a form has “Save”. The two never mix on one screen.',
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const note = (story: string) => ({ docs: { description: { story } } });

function Flow() {
  const [page, setPage] = useState<'profile' | 'settings' | SettingsPage>('profile');
  const look = useAppTheme();
  const back = () => setPage('settings');
  return (
    <>
      {page === 'profile' && <Profile onEdit={() => setPage('personal')} onSettings={back} />}
      {page === 'settings' && (
        <Settings
          onBack={() => setPage('profile')}
          onOpen={setPage}
          theme={themes.find((t) => t.id === look.theme)?.label}
        />
      )}
      {page === 'personal' && <PersonalInfo onBack={back} />}
      {page === 'security' && <Security onBack={back} />}
      {page === 'notifications' && <NotificationSettings onBack={back} />}
      {page === 'appearance' && <Appearance onBack={back} {...look} />}
    </>
  );
}

export const WholeFlow: Story = {
  name: '9.0 · The whole flow',
  parameters: note('All the screens below, connected: start at the profile and go to Settings.'),
  render: () => <Flow />,
};

export const ProfileScreen: Story = {
  name: '9.1 · Profile',
  parameters: note(
    'A first-level screen with the tab bar: who I am on top, what is mine below. Settings are one row here, not the whole screen.',
  ),
  render: () => <Profile />,
};

export const SettingsList: Story = {
  name: '9.2 · Settings',
  parameters: note(
    'A row shows its current value, so many visits end here. “Sign out” stands apart at the bottom and says what it takes to come back.',
  ),
  render: () => <Settings />,
};

export const Protection: Story = {
  name: '9.3 · Security',
  parameters: note(
    'The score names the next step and answers a switch at once. Signing a device out can be undone, so it asks nothing and shows “Undo”.',
  ),
  render: () => <Security />,
};

export const Personal: Story = {
  name: '9.4 · Personal info',
  parameters: note(
    'A form, so it has “Save”, and the button wakes up only when something has changed. It comes after the last field.',
  ),
  render: () => <PersonalInfo />,
};

export const Notifications: Story = {
  name: '9.5 · Notifications',
  parameters: note(
    'Grouped by what the person cares about. What cannot be turned off stays in the list and says why, instead of disappearing.',
  ),
  render: () => <NotificationSettings />,
};

export const NotificationsBlocked: Story = {
  name: '9.5a · Notifications blocked by the phone',
  parameters: note(
    'When the phone blocks notifications, the switches would lie. The screen says so and leads to the fix.',
  ),
  render: () => <NotificationSettings isBlocked />,
};

export const Look: Story = {
  name: '9.6 · Appearance',
  parameters: note(
    'The screen is its own example: the theme and the text size change right away. The theme cards are the same in both themes.',
  ),
  render: function Render() {
    return <Appearance {...useAppTheme()} />;
  },
};

// Toasts outlive a story: the next one starts without them.
const withToasts = { tags: ['!dev', '!autodocs'], beforeEach: () => () => toast.clear() };

export const ProtectionInteraction: Story = {
  ...withToasts,
  render: () => <Security />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('switch', { name: /Sign-in alerts/ }));
    await expect(canvas.getByText('Well protected')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Sign out iPad' }));
    await expect(canvas.queryByText('iPad')).toBeNull();
    await userEvent.click(await screen.findByRole('button', { name: 'Undo' }));
    await expect(canvas.getByText('iPad')).toBeVisible();
  },
};

export const LookInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    return <Appearance {...useAppTheme()} />;
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('radio', { name: 'Dark' }));
    await expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  },
};

// Last: the date field leaves a screen reader announcement on the page for a few seconds.
export const PersonalInteraction: Story = {
  ...withToasts,
  render: () => <PersonalInfo />,
  play: async ({ canvas }) => {
    const save = canvas.getByRole('button', { name: 'Save' });
    await expect(save).toBeDisabled();
    const email = canvas.getByRole('textbox', { name: 'Email' });
    await userEvent.type(email, '.org');
    await expect(save).toBeEnabled();
    await userEvent.click(save);
    await waitFor(() => expect(screen.getByText('Saved')).toBeVisible(), { timeout: 3000 });
    await waitFor(() => expect(save).toBeDisabled());
  },
};
