import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Test, TestResults, TestSuite } from './TestResults';

const meta = { title: 'AI/Test Results', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <TestResults status="error" summary="Ran 1,250,000 tests, 98,000 failed, 12,000 skipped" defaultOpen>
        <TestSuite status="error" name={`${long.word}${long.word}.test.ts, 3 tests, 1 failed`} defaultOpen>
          <Test name={long.text} />
          <Test status="skipped" name={long.word + long.word} />
          <Test status="failed" name={long.text} error={`${long.text}\n${long.word}${long.word}`} defaultOpen />
        </TestSuite>
        <TestSuite name="empty.test.ts" defaultOpen />
      </TestResults>
      <TestResults status="running" summary={long.text} />
    </Edge>
  ),
};
