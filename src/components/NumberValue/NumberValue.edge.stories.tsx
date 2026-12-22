import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits } from '../../../.storybook/edge';
import { NumberValue } from './NumberValue';

const meta = { title: 'Data Display/Number Value', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <NumberValue value={0} />
      <NumberValue value={-0.004} minimumFractionDigits={2} />
      <NumberValue value={9876543210.99} size="lg" formatOptions={{ style: 'currency', currency: 'USD' }} />
    </Edge>
  ),
};
