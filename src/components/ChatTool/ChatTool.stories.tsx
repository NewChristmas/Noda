import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChatTool, ChatToolGroup, type ChatToolState } from './ChatTool';

const meta = {
  title: 'AI/Chat Tool',
  component: ChatTool,
  args: {
    toolName: 'searchDocs',
    state: 'output-available',
    defaultExpanded: true,
    input: '{\n  "query": "streaming responses",\n  "limit": 3\n}',
    output: '{\n  "matches": 3,\n  "top": "Streaming with useChat"\n}',
  },
  argTypes: {
    state: {
      control: 'select',
      options: ['input-streaming', 'input-available', 'output-available', 'output-error', 'approval-requested'],
    },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 400 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ChatTool>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const States: Story = {
  render: (args) => (
    <div className="flex flex-col gap-12">
      {(
        [
          'input-streaming',
          'input-available',
          'output-available',
          'output-error',
          'approval-requested',
        ] as ChatToolState[]
      ).map((state) => (
        <ChatTool
          key={state}
          {...args}
          state={state}
          defaultExpanded={false}
          errorText="Request timed out after 30 s."
        />
      ))}
    </div>
  ),
};

export const Error: Story = {
  args: { state: 'output-error', output: undefined, errorText: 'Request timed out after 30 s.' },
};
export const Approval: Story = { args: { state: 'approval-requested', output: undefined } };
export const Streaming: Story = {
  args: { state: 'input-streaming', input: '{\n  "query": "streaming res', output: undefined },
};
export const Collapsed: Story = { args: { defaultExpanded: false } };

export const Grouped: Story = {
  render: () => (
    <ChatToolGroup defaultExpanded>
      <ChatTool toolName="readFile" input={'{ "path": "src/App.tsx" }'} />
      <ChatTool toolName="runTests" state="input-streaming" />
      <ChatTool toolName="searchDocs" state="output-error" errorText="Not found." />
    </ChatToolGroup>
  ),
};
