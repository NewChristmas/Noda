import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import placeholder from '../../../.storybook/assets/placeholder.jpg';
import { PhotoGrid } from './PhotoGrid';

const meta = { title: 'Data Display/Photo Grid', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

const photos = (count: number) => Array.from({ length: count }, () => ({ src: placeholder, alt: long.text }));

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <PhotoGrid images={photos(1)} />
      <PhotoGrid images={photos(3)} />
      <PhotoGrid images={photos(12_345)} />
      <div className="w-120">
        <PhotoGrid images={photos(1_004)} />
      </div>
      <PhotoGrid images={[{ src: 'data:image/png;base64,', alt: 'Receipt' }, ...photos(1)]} />
    </Edge>
  ),
};
