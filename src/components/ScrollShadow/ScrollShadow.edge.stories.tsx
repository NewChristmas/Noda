import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { ScrollShadow } from './ScrollShadow';

const meta = { title: 'Layout/Scroll Shadow', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <ScrollShadow aria-label="Terms" className="h-120 text-p2">
        {long.word + long.word} {long.text} {long.text} {long.text}
      </ScrollShadow>
      {/* The two fades are longer than the box. */}
      <ScrollShadow aria-label="Low box" className="h-40 text-p2">
        {long.text}
      </ScrollShadow>
      <ScrollShadow aria-label="Short text" className="h-64 text-p2">
        Nothing to scroll
      </ScrollShadow>
      <ScrollShadow orientation="horizontal" aria-label="One line" className="text-p2 whitespace-nowrap">
        {long.text}
      </ScrollShadow>
    </Edge>
  ),
};
