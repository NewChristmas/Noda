import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { VoiceOrb, type VoiceOrbState } from './VoiceOrb';

const meta = {
  title: 'Animation/Voice Orb',
  component: VoiceOrb,
  args: { state: 'idle', size: 220, dots: 220, label: true },
  argTypes: {
    state: { control: 'inline-radio', options: ['idle', 'listening', 'thinking', 'speaking'] },
    level: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    size: { control: { type: 'range', min: 64, max: 400, step: 4 } },
    dots: { control: { type: 'range', min: 40, max: 400, step: 10 } },
    label: { control: 'boolean' },
    onPress: { control: false },
  },
} satisfies Meta<typeof VoiceOrb>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Idle, Listening, Thinking, Speaking. */
export const States: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-start justify-center gap-32">
      {(['idle', 'listening', 'thinking', 'speaking'] as const).map((s) => (
        <VoiceOrb key={s} {...args} state={s} size={160} />
      ))}
    </div>
  ),
};

const next: Record<VoiceOrbState, VoiceOrbState> = {
  idle: 'listening',
  listening: 'thinking',
  thinking: 'speaking',
  speaking: 'idle',
};

/** With `onPress` the orb is a button. Press it to walk through the states. */
export const Pressable: Story = {
  render: function Render(args) {
    const [state, setState] = useState<VoiceOrbState>('idle');
    return <VoiceOrb {...args} state={state} onPress={() => setState((s) => next[s])} />;
  },
};

export const PressInteraction: Story = {
  ...Pressable,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Tap to speak' }));
    await expect(canvas.getByRole('button', { name: 'Listening…' })).toBeVisible();
    await expect(canvas.getByText('Listening…')).toHaveAttribute('aria-live', 'polite');
  },
};
