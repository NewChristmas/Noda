import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { GlowFrame } from './GlowFrame';

const meta = { title: 'Animation/Glow Frame', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      {(['sm', 'md', 'lg'] as const).map((intensity) => (
        <div key={intensity} className="flex items-center gap-24">
          {/* The light reaches further in than the box is wide. */}
          <GlowFrame intensity={intensity} className="size-16 rounded-full" />
          <GlowFrame intensity={intensity} className="h-32 flex-1" />
        </div>
      ))}
      <GlowFrame intensity="lg" width={8} className="mx-8 rounded-16 p-16 text-p2">
        {long.word + long.word} {long.text}
      </GlowFrame>
      <GlowFrame width={0} className="rounded-16 p-16 text-p2">
        No bright edge
      </GlowFrame>
    </Edge>
  ),
};
