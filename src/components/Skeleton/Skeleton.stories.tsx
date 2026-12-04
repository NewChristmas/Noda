import type { Meta, StoryObj } from '@storybook/react-vite';
import { Skeleton } from './Skeleton';

const meta = {
  title: 'Feedback/Skeleton',
  component: Skeleton,
  args: { shape: 'rect', animationType: 'shimmer' },
  argTypes: {
    shape: { control: 'inline-radio', options: ['text', 'circle', 'rect'] },
    animationType: { control: 'inline-radio', options: ['shimmer', 'none'] },
    width: { control: 'text' },
    height: { control: 'text' },
  },
} satisfies Meta<typeof Skeleton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Shapes: Story = {
  render: () => (
    <div className="flex items-center gap-24">
      <Skeleton shape="text" width={160} />
      <Skeleton shape="circle" />
      <Skeleton shape="rect" width={160} height={90} />
    </div>
  ),
};

export const NoAnimation: Story = { args: { animationType: 'none' } };

/** The loading region is marked busy; the shapes are hidden from assistive technology. */
export const ListItem: Story = {
  render: () => (
    <div aria-busy="true" className="flex w-320 items-center gap-12">
      <Skeleton shape="circle" />
      <div className="flex flex-1 flex-col gap-8">
        <Skeleton shape="text" width="100%" />
        <Skeleton shape="text" width="60%" />
      </div>
    </div>
  ),
};
