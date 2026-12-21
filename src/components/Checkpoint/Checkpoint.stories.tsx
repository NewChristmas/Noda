import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Flag } from 'lucevias';
import { Checkpoint, CheckpointIcon } from './Checkpoint';

const meta = {
  title: 'AI/Checkpoint',
  component: Checkpoint,
  args: { label: 'Checkpoint 3', onRestore: () => {} },
  decorators: [
    (Story) => (
      <div className="w-420 p-24">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Checkpoint>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithIcon: Story = {
  args: {
    label: (
      <>
        <CheckpointIcon>
          <Flag />
        </CheckpointIcon>
        Before refactor
      </>
    ),
  },
};

export const LabelOnly: Story = { args: { onRestore: undefined } };

export const InConversation: Story = {
  render: () => {
    const [count, setCount] = useState(3);
    return (
      <div className="flex flex-col gap-16 text-p2 text-primary">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="flex flex-col gap-16">
            <p>Turn {i + 1}: a message from the assistant.</p>
            <Checkpoint label={`Checkpoint ${i + 1}`} onRestore={() => setCount(i + 1)} />
          </div>
        ))}
      </div>
    );
  },
};
