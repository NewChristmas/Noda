import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { PromptSuggestion } from './PromptSuggestion';

const meta = { title: 'AI/Prompt Suggestion', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <PromptSuggestion layout="cards">
        <PromptSuggestion.Item title={long.label} description={long.text} />
      </PromptSuggestion>
    </Edge>
  ),
};
