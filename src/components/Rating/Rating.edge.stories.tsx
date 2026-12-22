import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits } from '../../../.storybook/edge';
import { Rating } from './Rating';

const meta = { title: 'Forms/Rating', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Rating aria-label="Zero" defaultValue={0} showValue />
      <Rating aria-label="Full" defaultValue={5} showValue count={1234567} />
      <Rating aria-label="Fraction" value={0.1} isReadOnly showValue />
      <Rating aria-label="Large" size="lg" value={4.9} isReadOnly showValue count={200} />
    </Edge>
  ),
};
