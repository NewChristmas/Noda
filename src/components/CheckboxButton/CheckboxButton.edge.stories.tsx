import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, overflowsForNow, long } from '../../../.storybook/edge';
import { CreditCard } from 'lucevias';
import { CheckboxButton } from './CheckboxButton';

const meta = { title: 'Forms/Checkbox Button', tags: ['!dev', '!autodocs'], play: overflowsForNow } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge width={240}>
      <CheckboxButton icon={<CreditCard aria-hidden />} description={long.text}>
        {long.label}
      </CheckboxButton>
      <CheckboxButton defaultSelected>{long.word}</CheckboxButton>
    </Edge>
  ),
};
