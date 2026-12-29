import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { TextField } from './TextField';

const meta = { title: 'Forms/Text Field', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <TextField label={long.label} defaultValue={long.text} description={long.text} />
      <TextField
        label={long.label}
        labelPlacement="inside"
        defaultValue={long.word}
        isInvalid
        errorMessage={long.text}
      />
      <TextField label={long.label} defaultValue={long.word} isSuccess successMessage={long.text} />
      <TextField label={long.label} isRequired placeholder={long.text} />
    </Edge>
  ),
};
