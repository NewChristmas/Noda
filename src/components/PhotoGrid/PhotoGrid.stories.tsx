import type { Meta, StoryObj } from '@storybook/react-vite';
import placeholder from '../../../.storybook/assets/placeholder.jpg';
import { PhotoGrid } from './PhotoGrid';

const photos = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ src: placeholder, alt: `Mountain lake ${i + 1}` }));

const meta = {
  title: 'Data Display/Photo Grid',
  component: PhotoGrid,
  args: { images: photos(3), 'aria-label': 'Photos' },
  decorators: [
    (Story) => (
      <div className="w-358">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PhotoGrid>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Counts: Story = {
  decorators: [],
  render: (args) => (
    <div className="flex flex-wrap items-start gap-24">
      {[1, 2, 3, 4, 5].map((n) => (
        <div key={n} className="w-358">
          <PhotoGrid {...args} images={photos(n)} aria-label={`${n} photos`} />
        </div>
      ))}
    </div>
  ),
};
export const More: Story = { args: { images: photos(17) } };
