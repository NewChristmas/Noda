import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Surface } from './Surface';

const meta = { title: 'Layout/Surface', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      {(['default', 'secondary', 'tertiary', 'outline'] as const).map((variant) => (
        <Surface key={variant} variant={variant} className="text-p2">
          {long.word + long.word} {long.text}
        </Surface>
      ))}
      <Surface />
    </Edge>
  ),
};
