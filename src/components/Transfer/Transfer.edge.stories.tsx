import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Transfer } from './Transfer';
import example from './Transfer.stories';

const meta = { title: 'Selection/Transfer', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Transfer {...example.args} />
      <Transfer
        items={[
          { id: 1, label: long.label, meta: long.text },
          { id: 2, label: long.word },
        ]}
        titles={[long.label, 'Selected']}
      />
    </Edge>
  ),
};
