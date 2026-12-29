import type { Meta, StoryObj } from '@storybook/react-vite';
import placeholder from '../../../.storybook/assets/placeholder.jpg';
import { PhotoGrid } from './PhotoGrid';

const photos = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ src: placeholder, alt: `Mountain lake ${i + 1}` }));

const meta = {
  title: 'Data Display/Photo Grid',
  component: PhotoGrid,
  args: { images: photos(3), 'aria-label': 'Photos' },
  render: (args) => (
    <div className="w-358 max-w-full">
      <PhotoGrid {...args} />
    </div>
  ),
} satisfies Meta<typeof PhotoGrid>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Counts: Story = {
  render: (args) => (
    <div className="grid w-640 max-w-full grid-cols-1 items-start gap-24 sm:grid-cols-2">
      {[1, 2, 3, 4, 5].map((n) => (
        <div key={n}>
          <PhotoGrid {...args} images={photos(n)} aria-label={`${n} photos`} />
        </div>
      ))}
    </div>
  ),
};
export const More: Story = { args: { images: photos(17) } };
