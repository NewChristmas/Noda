import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { ModelSelector } from './ModelSelector';
import example from './ModelSelector.stories';

const meta = { title: 'AI/Model Selector', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <ModelSelector {...example.args} defaultModel="claude-sonnet-4-5" />
      <ModelSelector
        providers={[{ name: 'Provider', models: [{ id: 'long', name: long.label }] }]}
        efforts={[{ id: 'high', name: 'Extra high' }]}
        defaultValue={long.text}
      />
    </Edge>
  ),
};
