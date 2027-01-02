import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { TextShimmer } from './TextShimmer';

const meta = { title: 'Animation/Text Shimmer', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <TextShimmer phase="middle">{long.text}</TextShimmer>
      <TextShimmer phase="middle" tone="muted" size="sm">
        {long.word + long.word}
      </TextShimmer>
      <div className="flex gap-8">
        <span className="shrink-0 text-p2">Step 1</span>
        <TextShimmer phase="middle">{long.word + long.word}</TextShimmer>
      </div>
      <TextShimmer phase="start">…</TextShimmer>
    </Edge>
  ),
};
