import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Button } from '../Button/Button';
import { Separator } from './Separator';

const meta = { title: 'Layout/Separator', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Separator>{''}</Separator>
      <Separator>or</Separator>
      <Separator>{long.text}</Separator>
      <Separator align="start">{long.word}</Separator>
      <Separator>
        <Button size="sm" variant="secondary">
          {long.label}
        </Button>
        <Button size="sm" variant="secondary">
          {long.word}
        </Button>
      </Separator>
    </Edge>
  ),
};
