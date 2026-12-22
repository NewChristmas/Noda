import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef } from 'react';
import { ScrollProgress } from './ScrollProgress';

const meta = {
  title: 'Feedback/Scroll Progress',
  component: ScrollProgress,
  args: { ticks: 32, showValue: true },
} satisfies Meta<typeof ScrollProgress>;
export default meta;
type Story = StoryObj<typeof meta>;

const paragraph =
  'Scroll this panel. The tick at your position stretches and the number shows how far you have read. The marker follows the scroll on a spring, so fast flicks still look calm.';

export const Playground: Story = {
  render: function Render(args) {
    const ref = useRef<HTMLDivElement>(null);
    return (
      <div className="flex h-320 w-560 gap-24 rounded-12 border border-secondary p-16">
        <ScrollProgress {...args} container={ref} className="h-full shrink-0" />
        <div
          ref={ref}
          tabIndex={0}
          aria-label="Article"
          className="h-full flex-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-8 text-p2 text-secondary outline-none focus-visible:focus-ring"
        >
          {Array.from({ length: 12 }, (_, i) => (
            <p key={i} className="mb-16">
              {paragraph}
            </p>
          ))}
        </div>
      </div>
    );
  },
};
