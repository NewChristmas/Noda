import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { StackTrace, type StackFrame } from './StackTrace';

const frames: StackFrame[] = [
  { fn: long.word + long.word, file: `src/${long.word}/${long.word}.ts`, line: 1250, column: 98 },
  { file: 'src/index.ts' },
  { fn: 'render', file: `node_modules/${long.word}/index.js`, line: 1, href: '#' },
];

const meta = { title: 'AI/Stack Trace', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <StackTrace error={`TypeError: ${long.text}`} frames={frames} defaultOpen />
      <StackTrace error={`TypeError: ${long.word}${long.word}`} frames={frames} layout="links" defaultOpen />
      <StackTrace error="No frames" frames={[]} defaultOpen />
      <StackTrace error="No frames" frames={[]} layout="links" defaultOpen />
    </Edge>
  ),
};
