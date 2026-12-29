import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import placeholder from '../../../.storybook/assets/placeholder.jpg';
import { Avatar, AvatarGroup, type AvatarColor, type AvatarSize } from './Avatar';
import { Buildings } from 'lucevias';

const sizes: AvatarSize[] = [20, 24, 32, 40, 48, 56, 72, 96];
const colors: AvatarColor[] = ['default', 'blue', 'teal', 'orange', 'magenta', 'purple'];

const meta = {
  title: 'Data Display/Avatar',
  component: Avatar,
  args: { name: 'Aleksey Kolesnikov', shape: 'circle', color: 'blue', size: 40 },
  argTypes: {
    shape: { control: 'inline-radio', options: ['circle', 'square'] },
    color: { control: 'select', options: colors },
    size: { control: 'select', options: sizes },
    status: { control: 'inline-radio', options: [undefined, 'online', 'busy', 'away', 'offline'] },
    src: { control: 'text' },
    icon: { control: false },
  },
} satisfies Meta<typeof Avatar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-16">
      {sizes.map((size) => (
        <Avatar key={size} size={size} name="Aleksey Kolesnikov" color="blue" />
      ))}
    </div>
  ),
};

export const Colors: Story = {
  render: () => (
    <div className="flex items-center gap-16">
      {colors.map((color) => (
        <Avatar key={color} color={color} name="Aleksey Kolesnikov" size={48} />
      ))}
    </div>
  ),
};

export const Shapes: Story = {
  render: () => (
    <div className="flex items-center gap-16">
      <Avatar name="Aleksey Kolesnikov" color="blue" size={56} />
      <Avatar name="Acme Inc" color="orange" size={56} shape="square" />
      <Avatar name="Acme Inc" icon={<Buildings aria-hidden />} size={56} shape="square" />
      <Avatar aria-label="Guest" size={56} />
    </div>
  ),
};

// A photo that cannot load falls back to initials.
export const ImageFallback: Story = { args: { src: 'https://invalid.localhost/photo.png', size: 56 } };
export const Image: Story = {
  args: { src: placeholder, size: 56 },
};

export const WithStatus: Story = {
  render: () => (
    <div className="flex items-center gap-16">
      {(['online', 'busy', 'away', 'offline'] as const).map((status) => (
        <Avatar key={status} name="Aleksey Kolesnikov" color="teal" size={48} status={status} />
      ))}
    </div>
  ),
};

export const Group: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-16">
      {([24, 32, 40] as const).map((size) => (
        <AvatarGroup key={size} size={size} max={3}>
          {(['Aleksey Kolesnikov', 'Mark Smith', 'Jin Lee', 'Olga Petrova', 'Ravi Shah', 'Eve Adams'] as const).map(
            (n, i) => (
              <Avatar key={n} name={n} color={colors[(i % 5) + 1]} />
            ),
          )}
        </AvatarGroup>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getAllByRole('group', { name: '6 people' })).toHaveLength(3);
    await expect(c.getAllByRole('img', { name: '3 more' })).toHaveLength(3);
  },
};
