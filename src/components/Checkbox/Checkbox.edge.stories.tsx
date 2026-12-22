import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Checkbox } from './Checkbox';

const meta = { title: 'Forms/Checkbox', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Checkbox description={long.text}>{long.label}</Checkbox>
      <Checkbox isIndeterminate>{long.word}</Checkbox>
      <Checkbox isInvalid size="sm" description={long.text}>
        {long.label}
      </Checkbox>
    </Edge>
  ),
};
