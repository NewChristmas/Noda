import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { GradientBackground } from './GradientBackground';

const meta = { title: 'Backgrounds/Gradient Background', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <GradientBackground variant="floor" className="h-40" />
      <GradientBackground intensity={1} fade={0} speed={0} className="h-120" />
      <GradientBackground variant="iris" className="p-16">
        <p className="text-p2 text-primary">{long.text}</p>
        <p className="text-p2 text-primary">{long.word}</p>
      </GradientBackground>
    </Edge>
  ),
};
