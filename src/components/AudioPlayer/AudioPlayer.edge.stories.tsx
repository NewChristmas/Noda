import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { AudioPlayer } from './AudioPlayer';

const meta = { title: 'Media/Audio Player', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

const ramp = Array.from({ length: 500 }, (_, i) => i / 499);

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <AudioPlayer src="" title={long.label} onMenu={() => {}} />
      <AudioPlayer src="" title={long.word + long.word} waveform={ramp} onMenu={() => {}} />
      <AudioPlayer src="" title="Not measured yet" waveform={[]} />
      <AudioPlayer src="" title="One number" waveform={[1]} />
      <AudioPlayer src="" title="Out of range" waveform={[-1, 2, Number.NaN, 0.5]} />
      <AudioPlayer src="" title="Narrow" waveform={ramp} onMenu={() => {}} className="w-180" />
    </Edge>
  ),
};
