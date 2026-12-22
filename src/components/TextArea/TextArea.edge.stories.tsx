import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { TextArea } from './TextArea';

const meta = { title: 'Forms/Text Area', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <TextArea
        label={long.label}
        defaultValue={`${long.text} ${long.word}${long.word}`}
        maxLength={500}
        description={long.text}
      />
      <TextArea label="At the limit" defaultValue="1234567890" maxLength={10} />
    </Edge>
  ),
};
