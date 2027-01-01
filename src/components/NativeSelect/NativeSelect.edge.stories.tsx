import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Star } from 'lucevias';
import { NativeSelect } from './NativeSelect';

const meta = { title: 'Selection/Native Select', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <NativeSelect label={long.label} description={long.text} startContent={<Star aria-hidden />}>
        <option>{long.text}</option>
      </NativeSelect>
      <NativeSelect label={long.word} isRequired isInvalid errorMessage={long.text}>
        <option>{long.word}</option>
      </NativeSelect>
      <NativeSelect label="Long word in the message" isInvalid errorMessage={long.word + long.word}>
        <option>Short</option>
      </NativeSelect>
      <NativeSelect label="Read only" isReadOnly>
        <option>{long.text}</option>
      </NativeSelect>
      <div className="w-120">
        <NativeSelect label="Narrow" size="sm">
          <option>{long.label}</option>
        </NativeSelect>
      </div>
      <NativeSelect label="No options" />
    </Edge>
  ),
};
