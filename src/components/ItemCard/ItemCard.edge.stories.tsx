import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Globe } from 'lucevias';
import { ItemCard } from './ItemCard';

const meta = { title: 'Data Display/Item Card', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <ItemCard
        title={long.label}
        description={long.text}
        icon={<Globe />}
        endContent="English (United Kingdom)"
        isPressable
      />
      <ItemCard title={long.word} />
    </Edge>
  ),
};
