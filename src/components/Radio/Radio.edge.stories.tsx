import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Radio, RadioGroup } from './Radio';

const meta = { title: 'Forms/Radio', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <RadioGroup label={long.label} description={long.text} defaultValue="b">
        <Radio value="a">{long.label}</Radio>
        <Radio value="b">{long.word}</Radio>
      </RadioGroup>
      <RadioGroup label="In a row" orientation="horizontal">
        <Radio value="a">Every month</Radio>
        <Radio value="b">Every quarter</Radio>
        <Radio value="c">Every year</Radio>
      </RadioGroup>
    </Edge>
  ),
};
