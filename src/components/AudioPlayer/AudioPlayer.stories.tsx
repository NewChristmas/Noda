import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, userEvent, waitFor, within } from 'storybook/test';
import { ChatConversation } from '../ChatConversation/ChatConversation';
import { ChatMessage } from '../ChatMessage/ChatMessage';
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

/** How loud a spoken message is, from 0 to 1. Your server or `getWaveform` gives these numbers. */
const speech = [
  0.06, 0.1, 0.32, 0.58, 0.74, 0.5, 0.66, 0.88, 0.6, 0.34, 0.12, 0.05, 0.08, 0.4, 0.62, 0.95, 0.8, 0.54, 0.7, 0.46,
  0.28, 0.52, 0.36, 0.14, 0.05, 0.04, 0.05, 0.22, 0.48, 0.64, 0.42, 0.78, 1, 0.84, 0.56, 0.68, 0.44, 0.2, 0.08, 0.3,
  0.55, 0.72, 0.9, 0.62, 0.38, 0.5, 0.26, 0.1, 0.05, 0.05, 0.18, 0.44, 0.6, 0.82, 0.58, 0.7, 0.48, 0.34, 0.16, 0.06,
  0.12, 0.36, 0.5, 0.3, 0.42, 0.24, 0.1, 0.05,
];

const meta = {
  title: 'Media/Audio Player',
  component: AudioPlayer,
  args: { src: silence(), title: 'Voice message', onMenu: () => {} },
  decorators: [
    (Story) => (
      <div className="w-358 max-w-full">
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

/** The sound itself in place of the bar. Press it, drag along it or use the arrow keys to seek. */
export const WithWaveform: Story = { args: { src: silence(24), waveform: speech } };

/** Voice messages in a chat. A width on the player keeps every message the same size. */
export const InChat: Story = {
  args: { src: silence(24), waveform: speech, onMenu: undefined },
  render: (args) => (
    <ChatConversation>
      <ChatMessage.User
        attachments={<AudioPlayer {...args} className="w-280 max-w-full" />}
        timestamp="10:42"
        dateTime="10:42"
      />
      <ChatMessage.Assistant>
        <div className="flex flex-col gap-8">
          <AudioPlayer {...args} title="Spoken answer" src={silence(9)} className="w-280 max-w-full" />
          <p>You asked to move the meeting to Thursday at 11:00. I sent the new time to everyone.</p>
        </div>
      </ChatMessage.Assistant>
    </ChatConversation>
  ),
};

export const WaveformInteraction: Story = {
  ...WithWaveform,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const slider = await within(canvasElement).findByRole('slider', { name: 'Seek Voice message' });
    await waitFor(() => expect(slider).toBeEnabled());
    const reads = (time: string) => waitFor(() => expect(slider).toHaveAttribute('aria-valuetext', time));
    await reads('0:00 of 0:24');

    // A press on the middle of the wave.
    const wave = canvasElement.querySelector('[aria-hidden] > svg') as SVGElement;
    const box = wave.getBoundingClientRect();
    const at = { clientX: box.left + box.width / 2, clientY: box.top + 4, pointerId: 1, button: 0 };
    await fireEvent.pointerDown(wave, at);
    await fireEvent.pointerUp(wave, at);
    await reads('0:12 of 0:24');

    // The press also takes the focus, so the keys go on from there.
    await expect(slider).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await reads('0:13 of 0:24');
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    await reads('0:11 of 0:24');
    await userEvent.keyboard('{End}');
    await reads('0:24 of 0:24');
    await userEvent.keyboard('{ArrowRight}');
    await reads('0:24 of 0:24');
    await userEvent.keyboard('{Home}');
    await reads('0:00 of 0:24');
  },
};
