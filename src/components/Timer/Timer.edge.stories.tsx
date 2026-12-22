import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits } from '../../../.storybook/edge';
import { Timer } from './Timer';

const meta = { title: 'Date & Time/Timer', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Timer duration={0} aria-label="Zero" />
      <Timer duration={359999} aria-label="Hours" />
    </Edge>
  ),
};
