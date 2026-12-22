import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, overflowsForNow, long } from '../../../.storybook/edge';
import { Badge } from './Badge';

const meta = { title: 'Data Display/Badge', tags: ['!dev', '!autodocs'], play: overflowsForNow } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <div>
        <Badge>{long.label}</Badge>
      </div>
      <div>
        <Badge dot>{long.text}</Badge>
      </div>
      <div>
        <Badge>1</Badge>
      </div>
    </Edge>
  ),
};
