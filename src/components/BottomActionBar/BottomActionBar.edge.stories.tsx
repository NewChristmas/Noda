import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, overflowsForNow, long } from '../../../.storybook/edge';
import { Button } from '../Button/Button';
import { BottomActionBar } from './BottomActionBar';

const meta = { title: 'Buttons/Bottom Action Bar', tags: ['!dev', '!autodocs'], play: overflowsForNow } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <BottomActionBar layout="side-by-side">
        <Button size="lg">Confirm transfer</Button>
        <Button size="lg" variant="secondary">
          Save as template
        </Button>
      </BottomActionBar>
      <BottomActionBar layout="stacked">
        <Button size="lg">{long.label}</Button>
        <Button size="lg" variant="secondary">
          Later
        </Button>
      </BottomActionBar>
    </Edge>
  ),
};
