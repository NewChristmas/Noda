import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { CodeBlock } from './CodeBlock';

const sample = `import { useChat } from "ai/react";

export function Chat() {
  // stream the assistant reply
  const { messages, input } = useChat();
  return <Thread messages={messages} />;
}`;

const meta = {
  title: 'AI/Code Block',
  component: CodeBlock,
  args: { code: sample, language: 'tsx', showLineNumbers: true, header: true },
  argTypes: {
    language: {
      control: 'select',
      options: [
        'tsx',
        'typescript',
        'javascript',
        'json',
        'bash',
        'css',
        'html',
        'python',
        'yaml',
        'sql',
        'diff',
        'text',
      ],
    },
    showLineNumbers: { control: 'boolean' },
    header: { control: 'boolean' },
  },
  decorators: [
    (Story) => (
      <div className="w-560 max-w-full">
        <Story />
      </div>
    ),
  ],
  // Snapshots and tests wait for the highlighted state.
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector('[data-highlighted]')).not.toBeNull(), { timeout: 5000 });
  },
} satisfies Meta<typeof CodeBlock>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const WithoutHeader: Story = { args: { header: false } };
export const WithoutLineNumbers: Story = { args: { showLineNumbers: false } };
/** Figma "State = copied": the parts are exported so other components can build their own chrome. */
export const CopiedState: Story = {
  render: () => (
    <div className="overflow-hidden rounded-(--shape-code-block-container) bg-secondary">
      <CodeBlock.Header language="bash">
        <CodeBlock.CopyButton code="npm install shiki" isCopied />
      </CodeBlock.Header>
      <pre className="m-0 p-16 font-code text-[13px]/20px">
        <code>npm install shiki</code>
      </pre>
    </div>
  ),
  play: async () => {},
};
export const LongLines: Story = {
  args: {
    code: `const veryLongLine = "${'a-token-that-must-not-wrap-mid-token-'.repeat(8)}";`,
    language: 'typescript',
  },
  decorators: [
    (Story) => (
      <div className="w-400 max-w-full">
        <Story />
      </div>
    ),
  ],
};
export const Json: Story = {
  args: { code: '{\n  "name": "noda-ui",\n  "private": true,\n  "version": "0.1.0"\n}', language: 'json' },
};
export const PlainText: Story = {
  args: { code: 'No grammar for this label,\nso it stays plain text.', language: 'text' },
  play: async () => {},
};
