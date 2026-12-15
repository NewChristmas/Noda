import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import placeholder from '../../../.storybook/assets/placeholder.jpg';
import { ImageViewer } from './ImageViewer';
import { PhotoGrid } from '../PhotoGrid/PhotoGrid';

const images = Array.from({ length: 12 }, (_, i) => ({ src: placeholder, alt: `Mountain lake ${i + 1}`, caption: 'Coffee Lab, 14 March' }));

const meta = {
  title: 'Data Display/Image Viewer',
  component: ImageViewer,
  args: { images, index: 2, isOpen: true, onIndexChange: () => {}, onOpenChange: () => {} },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ImageViewer>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: function Render(args) {
    const [index, setIndex] = useState(args.index);
    const [open, setOpen] = useState(args.isOpen);
    return <ImageViewer {...args} index={index} onIndexChange={setIndex} isOpen={open} onOpenChange={setOpen} onShare={() => {}} />;
  },
};

/** Tap a tile to open the viewer at that photo; focus returns to the tile on close. */
export const FromPhotoGrid: Story = {
  args: { isOpen: false },
  render: function Render(args) {
    const [index, setIndex] = useState<number | null>(null);
    return (
      <div className="w-358 p-16">
        <PhotoGrid images={images} onOpen={setIndex} aria-label="Photos" />
        <ImageViewer {...args} index={index ?? 0} onIndexChange={setIndex} isOpen={index !== null} onOpenChange={(o) => !o && setIndex(null)} />
      </div>
    );
  },
};
