import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { ToggleButton } from './ToggleButton';

const meta = { title: 'Buttons/Toggle Button', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <ToggleButton>{long.label}</ToggleButton>
      <ToggleButton defaultSelected>{long.label}</ToggleButton>
    </Edge>
  ),
};
