import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Avatar, AvatarGroup } from './Avatar';

const meta = { title: 'Data Display/Avatar', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <div className="flex gap-8">
        <Avatar name="A" />
        <Avatar name={long.text} />
        <Avatar name="" />
        <Avatar name="Жанна Ёлкина" size={96} />
      </div>
      <AvatarGroup aria-label="Crowd" max={3}>
        {Array.from({ length: 1200 }, (_, i) => (
          <Avatar key={i} name={`User ${i}`} />
        ))}
      </AvatarGroup>
    </Edge>
  ),
};
