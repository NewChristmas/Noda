import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { SectionNav } from './SectionNav';

const meta = { title: 'Navigation/Section Nav', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <SectionNav
        items={[
          { id: 'edge-a', label: long.label },
          { id: 'edge-b', label: long.word },
          { id: 'edge-c', label: long.text },
        ]}
      />
    </Edge>
  ),
};
