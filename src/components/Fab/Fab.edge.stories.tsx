import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { PencilSimple } from 'lucevias';
import { Fab } from './Fab';

const meta = { title: 'Buttons/FAB', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Fab icon={<PencilSimple aria-hidden />}>{long.label}</Fab>
    </Edge>
  ),
};
