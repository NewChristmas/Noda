import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { CreditCard } from 'lucevias';
import { RadioButton, RadioButtonGroup } from './RadioButton';

const meta = { title: 'Forms/Radio Button', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge width={240}>
      <RadioButtonGroup aria-label="Card" defaultValue="b">
        <RadioButton value="a" icon={<CreditCard aria-hidden />} description={long.text}>
          {long.label}
        </RadioButton>
        <RadioButton value="b">{long.word}</RadioButton>
      </RadioButtonGroup>
    </Edge>
  ),
};
