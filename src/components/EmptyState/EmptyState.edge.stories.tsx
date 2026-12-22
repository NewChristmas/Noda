import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Button } from '../Button/Button';
import { EmptyState } from './EmptyState';

const meta = { title: 'Feedback/Empty State', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <EmptyState
        title={long.label}
        description={long.text}
        actions={
          <>
            <Button>Make a payment</Button>
            <Button variant="secondary">Read the instructions</Button>
          </>
        }
      />
      <EmptyState size="sm" title={long.word} />
    </Edge>
  ),
};
