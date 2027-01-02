import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import {
  ChainOfThought,
  ChainOfThoughtSearchResult,
  ChainOfThoughtSearchResults,
  ChainOfThoughtStep,
} from './ChainOfThought';

const meta = { title: 'AI/Chain of Thought', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <ChainOfThought title="Thought for a second" defaultOpen />
      <ChainOfThought title={long.text} status="running" defaultOpen>
        <ChainOfThoughtStep title="Searched the docs" description={long.text} />
        <ChainOfThoughtStep title={long.text} status="error" defaultOpen>
          {long.word + long.word}
        </ChainOfThoughtStep>
        <ChainOfThoughtStep title="Searched the web" description="1,250,000 sources" defaultOpen>
          <ChainOfThoughtSearchResults>
            <ChainOfThoughtSearchResult>{`${long.word}${long.word}.example.com`}</ChainOfThoughtSearchResult>
            <ChainOfThoughtSearchResult>example.com</ChainOfThoughtSearchResult>
          </ChainOfThoughtSearchResults>
        </ChainOfThoughtStep>
      </ChainOfThought>
    </Edge>
  ),
};
