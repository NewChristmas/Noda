import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, overflowsForNow, long } from '../../../.storybook/edge';
import { PlusCircle } from 'lucevias';
import { Button } from './Button';

const meta = { title: 'Buttons/Button', tags: ['!dev', '!autodocs'], play: overflowsForNow } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Button fullWidth>{long.label}</Button>
      <Button fullWidth variant="secondary">
        <PlusCircle aria-hidden />
        {long.label}
      </Button>
      <Button size="sm">{long.label}</Button>
      <Button isPending fullWidth>
        {long.label}
      </Button>
      <Button>OK</Button>
    </Edge>
  ),
};
