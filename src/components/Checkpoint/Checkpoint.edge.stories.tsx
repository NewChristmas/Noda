import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Flag } from 'lucevias';
import { Checkpoint, CheckpointIcon } from './Checkpoint';

const meta = { title: 'AI/Checkpoint', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Checkpoint label={long.label} onRestore={() => {}} />
      <Checkpoint
        label={
          <>
            <CheckpointIcon>
              <Flag />
            </CheckpointIcon>
            {long.word + long.word}
          </>
        }
        onRestore={() => {}}
      />
      <Checkpoint label="Checkpoint 1,250,000" onRestore={() => {}} restoreLabel="Restore this version" />
      <Checkpoint label="Start" />
    </Edge>
  ),
};
