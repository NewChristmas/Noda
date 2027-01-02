import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { HoldButton } from './HoldButton';
import { PressableFeedback } from './PressableFeedback';

const meta = { title: 'Animation/Pressable Feedback', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      {(['ripple', 'highlight', 'hold-to-confirm'] as const).map((variant) => (
        <PressableFeedback key={variant} variant={variant}>
          {long.text}
        </PressableFeedback>
      ))}
      <PressableFeedback>{long.word + long.word}</PressableFeedback>
      <PressableFeedback aria-label="Like">👍</PressableFeedback>
      <HoldButton label={long.label} doneLabel="Done" />
      <HoldButton label={long.word + long.word} doneLabel="Done" />
    </Edge>
  ),
};
