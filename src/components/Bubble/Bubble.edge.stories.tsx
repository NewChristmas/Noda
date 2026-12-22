import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Bubble, BubbleContent } from './Bubble';

const meta = { title: 'AI/Bubble', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Bubble>
        <BubbleContent>{long.text}</BubbleContent>
      </Bubble>
      <Bubble align="end" variant="tinted">
        <BubbleContent>{long.word + long.word}</BubbleContent>
      </Bubble>
      <Bubble>
        <BubbleContent>?</BubbleContent>
      </Bubble>
    </Edge>
  ),
};
