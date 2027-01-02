import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { CodeBlock } from './CodeBlock';

const meta = { title: 'AI/Code Block', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <CodeBlock code="" />
      <CodeBlock code={`const text = '${long.text}';`} language={long.word + long.word} showLineNumbers />
      <CodeBlock header={false} code={`// ${long.text}`} language="ts" />
      <CodeBlock
        showLineNumbers
        language="ts"
        code={Array.from({ length: 101 }, (_, i) => `step(${i + 1});`).join('\n')}
        className="[&_pre]:max-h-160 [&_pre]:overflow-y-auto"
      />
    </Edge>
  ),
};
