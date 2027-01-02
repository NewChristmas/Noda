import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import placeholder from '../../../.storybook/assets/placeholder.jpg';
import { VideoPlayer } from './VideoPlayer';

const meta = { title: 'Media/Video Player', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <VideoPlayer src="" poster={placeholder} aria-label={long.text} />
      <VideoPlayer src="" aria-label="No poster" />
      <VideoPlayer src="" poster={placeholder} aria-label="Small player" wrapperClassName="w-160!" />
      <VideoPlayer src="" poster={placeholder} aria-label="Tiny player" wrapperClassName="w-96!" />
      <VideoPlayer src="" poster={placeholder} aria-label="Vertical video" wrapperClassName="aspect-9/16!" />
    </Edge>
  ),
};
