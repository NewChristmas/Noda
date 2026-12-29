import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Flag } from 'lucevias';
import { Checkpoint, CheckpointIcon } from './Checkpoint';

const meta = {
  title: 'AI/Checkpoint',
  component: Checkpoint,
  args: { label: 'Before the new sign-in form', onRestore: () => {} },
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

const turns = [
  ['I added the sign-in form with email and password.', 'Sign-in form'],
  ['The form now remembers the email and shows errors under the fields.', 'Error messages'],
  ['I moved the texts into one file, so they are ready for translation.', 'Texts in one file'],
];

export const InConversation: Story = {
  render: () => {
    const [count, setCount] = useState(3);
    return (
      <div className="flex flex-col gap-16 text-p2 text-primary">
        {turns.slice(0, count).map(([text, label], i) => (
          <div key={label} className="flex flex-col gap-16">
            <p>{text}</p>
            <Checkpoint label={label} onRestore={() => setCount(i + 1)} />
          </div>
        ))}
      </div>
    );
  },
};
