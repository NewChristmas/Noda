import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Chip } from './Chip';

const meta = { title: 'Data Display/Chip', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <div>
        <Chip>{long.label}</Chip>
      </div>
      <div>
        <Chip onRemove={() => {}}>
          {long.word}
          {long.word}
        </Chip>
      </div>
      <div>
        <Chip>1</Chip>
      </div>
    </Edge>
  ),
};
