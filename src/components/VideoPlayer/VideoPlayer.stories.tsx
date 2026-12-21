import type { Meta, StoryObj } from '@storybook/react-vite';
import placeholder from '../../../.storybook/assets/placeholder.jpg';
import { VideoPlayer } from './VideoPlayer';

const meta = {
  title: 'Media/Video Player',
  component: VideoPlayer,
  // No video asset in the repo: the poster shows the Controls=visible state.
  args: { src: '', poster: placeholder, 'aria-label': 'Mountain lake timelapse' },
  decorators: [
    (Story) => (
      <div className="w-358">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof VideoPlayer>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
