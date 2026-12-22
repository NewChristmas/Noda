import type { Meta, StoryObj } from '@storybook/react-vite';
import { TextShimmer } from './TextShimmer';

const meta = {
  title: 'Animation/Text Shimmer',
  component: TextShimmer,
  args: { children: 'Thinking…', tone: 'default', size: 'md' },
  argTypes: {
    tone: { control: 'inline-radio', options: ['default', 'muted'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    phase: { control: 'inline-radio', options: [undefined, 'start', 'middle', 'end'] },
  },
} satisfies Meta<typeof TextShimmer>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Phases: Story = {
  render: () => (
    <div className="flex flex-col gap-12">
      {(['start', 'middle', 'end'] as const).map((phase) => (
        <TextShimmer key={phase} phase={phase}>
          Thinking… ({phase})
        </TextShimmer>
      ))}
    </div>
  ),
};

export const TonesAndSizes: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-16">
      {(['default', 'muted'] as const).flatMap((tone) =>
        (['sm', 'md'] as const).map((size) => (
          <TextShimmer key={tone + size} tone={tone} size={size} phase="middle">
            Searching the docs
          </TextShimmer>
        )),
      )}
    </div>
  ),
};

export const Muted: Story = { args: { tone: 'muted', phase: 'middle' } };
