import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Scroll } from './Scroll';

const meta = { title: 'Layout/Scroll', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Scroll aria-label="Terms" className="h-120 text-p2">
        {long.word + long.word} {long.text} {long.text} {long.text}
      </Scroll>
      {/* As tall as its content, up to a limit. */}
      <Scroll aria-label="Terms with a limit" className="max-h-120 text-p2">
        {long.text} {long.text} {long.text}
      </Scroll>
      <Scroll aria-label="Short text" className="h-64 text-p2">
        Nothing to scroll
      </Scroll>
      <Scroll aria-label="Empty" className="h-24" />
      <Scroll orientation="horizontal" aria-label="One line" className="text-p2 whitespace-nowrap">
        {long.text}
      </Scroll>
      <Scroll aria-label="Card" inset={16} className="h-120 rounded-16 border border-secondary text-p2">
        <div className="p-16">
          {long.text} {long.text}
        </div>
      </Scroll>
    </Edge>
  ),
};
