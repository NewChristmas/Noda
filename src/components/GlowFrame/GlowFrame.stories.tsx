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
      <div className="flex h-160 w-400 items-center justify-center rounded-16 bg-primary text-p2 text-secondary">Assistant is listening…</div>
    </GlowFrame>
  ),
};

export const Toggle: Story = {
  render: function Render(args) {
    const [on, setOn] = useState(false);
    return (
      <GlowFrame {...args} active={on} className="rounded-full">
        <Button onPress={() => setOn(!on)} variant="secondary">{on ? 'Stop' : 'Start'} listening</Button>
      </GlowFrame>
    );
  },
};

export const Intensities: Story = {
  render: () => (
    <div className="flex gap-32">
      {(['sm', 'md', 'lg'] as const).map((i) => (
        <GlowFrame key={i} intensity={i} className="rounded-12">
          <div className="flex size-120 items-center justify-center rounded-12 bg-primary text-p3 text-secondary">{i}</div>
        </GlowFrame>
      ))}
    </div>
  ),
};
