import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, waitFor } from 'storybook/test';
import { Edge, long, popupFits, smallPhone } from '../../../.storybook/edge';
import placeholder from '../../../.storybook/assets/placeholder.jpg';
import { ImageViewer } from './ImageViewer';

const meta = { title: 'Data Display/Image Viewer', tags: ['!dev', '!autodocs'] } satisfies Meta;
export default meta;

const noop = () => {};

/** The last of 1,200 photos, with a caption longer than the room under the photo. */
export const EdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <ImageViewer
        isOpen
        images={Array.from({ length: 1200 }, () => ({
          src: placeholder,
          alt: 'Receipt',
          caption: `${long.word + long.word} ${Array.from({ length: 6 }, () => long.text).join(' ')}`,
        }))}
        index={1199}
        onIndexChange={noop}
        onOpenChange={noop}
        onShare={noop}
      />
    </Edge>
  ),
  play: async () => {
    await popupFits('dialog');
  },
};

/** One photo that did not load, without a caption: its description stands in its place. */
export const BrokenOpenEdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <ImageViewer
        isOpen
        images={[{ src: 'data:image/png;base64,', alt: long.text }]}
        index={0}
        onIndexChange={noop}
        onOpenChange={noop}
      />
    </Edge>
  ),
  play: async () => {
    await popupFits('dialog');
    await waitFor(() => expect(screen.getByText(long.text)).toBeVisible());
  },
};
