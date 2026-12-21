import type { Meta, StoryObj } from '@storybook/react-vite';
import { AudioPlayer } from './AudioPlayer';

/** 2 s of silence as a WAV data URI, so the story needs no asset. */
function silence(seconds = 2, rate = 8000) {
  const n = seconds * rate,
    b = new DataView(new ArrayBuffer(44 + n));
  const w = (o: number, s: string) => {
    for (let i = 0; i < s.length; i++) b.setUint8(o + i, s.charCodeAt(i));
  };
  w(0, 'RIFF');
  b.setUint32(4, 36 + n, true);
  w(8, 'WAVEfmt ');
  b.setUint32(16, 16, true);
  b.setUint16(20, 1, true);
  b.setUint16(22, 1, true);
  b.setUint32(24, rate, true);
  b.setUint32(28, rate, true);
  b.setUint16(32, 1, true);
  b.setUint16(34, 8, true);
  w(36, 'data');
  b.setUint32(40, n, true);
  for (let i = 0; i < n; i++) b.setUint8(44 + i, 128);
  return URL.createObjectURL(new Blob([b.buffer], { type: 'audio/wav' }));
}

const meta = {
  title: 'Media/Audio Player',
  component: AudioPlayer,
  args: { src: silence(), title: 'Voice message', onMenu: () => {} },
  decorators: [
    (Story) => (
      <div className="w-358">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AudioPlayer>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const WithoutMenu: Story = { args: { onMenu: undefined } };
/** Starting the second player pauses the first. */
export const TwoPlayers: Story = {
  render: (args) => (
    <div className="flex flex-col gap-8">
      <AudioPlayer {...args} />
      <AudioPlayer {...args} title="Call recording" src={silence(3)} />
    </div>
  ),
};
