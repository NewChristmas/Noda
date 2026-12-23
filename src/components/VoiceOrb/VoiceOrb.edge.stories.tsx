import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { VoiceOrb } from './VoiceOrb';

const meta = { title: 'Animation/Voice Orb', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <VoiceOrb size={64} dots={40} state="listening" level={1} />
      <VoiceOrb size={400} state="thinking" label={{ thinking: long.text }} onPress={() => {}} />
      <VoiceOrb state="speaking" level={1} label={{ speaking: long.word }} />
    </Edge>
  ),
};
