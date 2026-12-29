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
import { expect, waitFor } from 'storybook/test';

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

/** The same point on the outline for a dot and a count; a long label grows away from the avatar. */
export const Shapes: Story = {
  render: () => (
    <div className="flex flex-col gap-24 p-12">
      {(['circle', 'square'] as const).map((shape) => (
        <div key={shape} className="flex gap-40">
          {[undefined, '3', '99+'].map((label) => (
            <Notification.Anchor
              key={label ?? 'dot'}
              notification={<Notification color="danger">{label}</Notification>}
            >
              <Avatar name="Aleksey Kolesnikov" color="blue" size={48} shape={shape} />
            </Notification.Anchor>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    // On a circle the count is centered on the edge, so its distance to the middle of the avatar is the radius.
    const avatar = canvas.getAllByRole('img')[1].getBoundingClientRect();
    const count = canvasElement.querySelectorAll('[aria-hidden].enter-pop')[1];
    const middle = (r: DOMRect) => [r.x + r.width / 2, r.y + r.height / 2];
    await waitFor(() => {
      const [x, y] = middle(count.getBoundingClientRect());
      const [cx, cy] = middle(avatar);
      expect(Math.abs(Math.hypot(x - cx, y - cy) - avatar.width / 2)).toBeLessThan(1);
    });
  },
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
