import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Terminal } from './Terminal';

const meta = { title: 'AI/Terminal', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Terminal
        title={`Ran pnpm add ${long.word}${long.word}`}
        description="1:24:05"
        output={`${long.text}\n${long.word}${long.word}${long.word}`}
        defaultOpen
      />
      <Terminal
        title="pnpm lint"
        description={long.text}
        status="error"
        output={Array.from({ length: 200 }, (_, i) => `line ${i + 1}`).join('\n')}
        defaultOpen
      />
      <Terminal title={long.text} status="running" />
    </Edge>
  ),
};
