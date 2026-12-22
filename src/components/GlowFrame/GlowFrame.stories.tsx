import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { GlowFrame } from './GlowFrame';
import { Button } from '../Button/Button';

const meta = {
  title: 'Animation/Glow Frame',
  component: GlowFrame,
  args: { active: true, intensity: 'md', width: 2 },
  argTypes: { intensity: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
} satisfies Meta<typeof GlowFrame>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <GlowFrame {...args} className="rounded-16">
      <div className="flex h-200 w-400 items-center justify-center rounded-16 bg-primary text-p2 text-secondary">
        Assistant is listening…
      </div>
    </GlowFrame>
  ),
};

export const Toggle: Story = {
  render: function Render(args) {
    const [on, setOn] = useState(false);
    return (
      <GlowFrame {...args} active={on} className="rounded-full">
        <Button onPress={() => setOn(!on)} variant="secondary">
          {on ? 'Stop' : 'Start'} listening
        </Button>
      </GlowFrame>
    );
  },
};

export const Intensities: Story = {
  render: () => (
    <div className="flex gap-32">
      {(['sm', 'md', 'lg'] as const).map((i) => (
        <GlowFrame key={i} intensity={i} className="rounded-16">
          <div className="flex size-160 items-center justify-center rounded-16 bg-primary text-p3 text-secondary">
            {i}
          </div>
        </GlowFrame>
      ))}
    </div>
  ),
};

/** A whole screen lit from its edges, like a phone while the assistant listens. */
export const Screen: Story = {
  render: (args) => (
    <GlowFrame {...args} intensity="lg" width={3} className="rounded-[44px]">
      <div className="flex h-560 w-272 flex-col items-center justify-end gap-8 rounded-[44px] bg-primary p-32 text-center">
        <span className="text-p1 text-primary">Listening…</span>
        <span className="text-p3 text-secondary">Ask about your schedule</span>
      </div>
    </GlowFrame>
  ),
  parameters: { docs: { story: { iframeHeight: 640 } } },
};
