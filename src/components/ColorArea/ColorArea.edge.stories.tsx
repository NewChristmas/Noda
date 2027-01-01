import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits } from '../../../.storybook/edge';
import { ColorArea } from './ColorArea';

const meta = { title: 'Color/Color Area', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <ColorArea defaultValue="hsb(0, 0%, 100%)" />
      <ColorArea className="h-160 w-full" defaultValue="hsb(359, 100%, 0%)" />
      <ColorArea className="size-64" defaultValue="hsb(210, 100%, 100%)" />
      <ColorArea className="h-120 w-full" colorSpace="rgb" defaultValue="#ffffff" />
    </Edge>
  ),
};
