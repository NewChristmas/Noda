import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bell } from 'lucevias';
import { Edge, fits } from '../../../.storybook/edge';
import { Avatar } from '../Avatar/Avatar';
import { IconButton } from '../IconButton/IconButton';
import { Notification, type NotificationSize } from './Notification';

const meta = { title: 'Feedback/Notification', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

const sizes: NotificationSize[] = ['sm', 'md', 'lg'];

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      {sizes.map((size) => (
        <div key={size} className="flex items-center gap-12">
          {[0, 7, 42, '99+', '12,500'].map((count) => (
            <Notification key={count} size={size} color="danger">
              {count}
            </Notification>
          ))}
          <Notification size={size} color="danger" />
        </div>
      ))}
      <div className="flex gap-48">
        <Notification.Anchor notification={<Notification color="danger">12,500</Notification>}>
          <Avatar name="Aleksey Kolesnikov" size={24} />
        </Notification.Anchor>
        <Notification.Anchor shape="square" notification={<Notification size="lg">0</Notification>}>
          <IconButton size="sm" variant="secondary" aria-label="Notifications, none" icon={<Bell />} />
        </Notification.Anchor>
      </div>
      <div className="flex">
        <Notification variant="soft" color="warning">
          Waiting for the confirmation from the bank
        </Notification>
      </div>
    </Edge>
  ),
};
