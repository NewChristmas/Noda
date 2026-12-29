import type { Meta, StoryObj } from '@storybook/react-vite';
import placeholder from '../../../.storybook/assets/placeholder.jpg';
import { Bell } from 'lucevias';
import { Avatar } from '../Avatar/Avatar';
import { IconButton } from '../IconButton/IconButton';
import {
  Notification,
  type NotificationColor,
  type NotificationPlacement,
  type NotificationSize,
  type NotificationVariant,
} from './Notification';

const colors: NotificationColor[] = ['default', 'accent', 'success', 'warning', 'danger'];
const variants: NotificationVariant[] = ['primary', 'secondary', 'soft'];
const sizes: NotificationSize[] = ['sm', 'md', 'lg'];
const placements: NotificationPlacement[] = ['top-right', 'top-left', 'bottom-right', 'bottom-left'];

const meta = {
  title: 'Feedback/Notification',
  component: Notification,
  args: { variant: 'primary', color: 'danger', size: 'md', children: '5' },
  argTypes: {
    variant: { control: 'inline-radio', options: variants },
    color: { control: 'select', options: colors },
    size: { control: 'inline-radio', options: sizes },
    children: { control: 'text', description: 'Label; empty renders a dot.' },
  },
} satisfies Meta<typeof Notification>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Notification.Anchor notification={<Notification {...args} />}>
      <Avatar src={placeholder} name="Aleksey Kolesnikov" />
    </Notification.Anchor>
  ),
};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-12">
      {variants.map((v) => (
        <div key={v} className="flex items-center gap-12">
          {colors.map((c) => (
            <Notification key={c} variant={v} color={c}>
              {v === 'primary' ? '12' : '5'}
            </Notification>
          ))}
        </div>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-16">
      {sizes.map((s) => (
        <Notification key={s} size={s} color="accent">
          99+
        </Notification>
      ))}
      {sizes.map((s) => (
        <Notification key={`${s}d`} size={s} color="accent" />
      ))}
    </div>
  ),
};

export const Anchored: Story = {
  render: () => (
    <div className="flex gap-24 p-12">
      {placements.map((p) => (
        <Notification.Anchor key={p} placement={p} notification={<Notification color="danger">3</Notification>}>
          <Avatar name="Aleksey Kolesnikov" color="blue" size={40} />
        </Notification.Anchor>
      ))}
    </div>
  ),
};

export const OnIconButton: Story = {
  render: () => (
    <Notification.Anchor
      notification={
        <Notification color="danger" size="sm">
          3
        </Notification>
      }
    >
      <IconButton aria-label="Inbox, 3 unread" variant="secondary" icon={<Bell />} />
    </Notification.Anchor>
  ),
};
