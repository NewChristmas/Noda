import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits } from '../../../.storybook/edge';
import { Companion } from './Companion';

const meta = { title: 'Animation/Companion', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Companion size={16} mood="happy" />
      <Companion size={95} mood="angry" intensity={1.3} browWeight={1.8} />
      <Companion size={96} mood="angry" intensity={0.4} browWeight={0.7} />
      {/* Room for the tilt: a wide shape leans out of its own box. */}
      <div className="flex justify-between px-16">
        <Companion size={112} color="not a color" stretchX={0.8} stretchY={1.2} />
        <Companion size={112} color="#fff" surface="flat" face="full" mood="hidingPain" shape="triangle" />
      </div>
      {/* Wider than the column, it shrinks to fit. */}
      <div className="p-24">
        <Companion size={400} mood="asleep" shape="leaf" color="#000" />
      </div>
    </Edge>
  ),
};
