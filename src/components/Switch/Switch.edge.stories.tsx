import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, overflowsForNow, long } from '../../../.storybook/edge';
import { Switch } from './Switch';

const meta = { title: 'Forms/Switch', tags: ['!dev', '!autodocs'], play: overflowsForNow } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Switch description={long.text}>{long.label}</Switch>
      <Switch labelPlacement="start" defaultSelected description={long.text}>
        {long.label}
      </Switch>
      <Switch>{long.word}</Switch>
    </Edge>
  ),
};
