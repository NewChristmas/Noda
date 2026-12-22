import type { Meta, StoryObj } from '@storybook/react-vite';
import { Context, ContextContent, ContextContentBody, ContextContentFooter, ContextTrigger } from './Context';

const meta = {
  title: 'AI/Context',
  component: Context,
  args: { usedTokens: 16_000, maxTokens: 200_000, children: null },
  argTypes: {
    usedTokens: { control: { type: 'number', min: 0 } },
    maxTokens: { control: { type: 'number', min: 1 } },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-240 items-start justify-center p-32">
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { story: { inline: false, iframeHeight: 280 } } },
} satisfies Meta<typeof Context>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Context {...args}>
      <ContextTrigger />
      <ContextContent />
    </Context>
  ),
};

/** Open on render, for docs and visual tests. */
export const Open: Story = {
  render: (args) => (
    <Context {...args} defaultOpen>
      <ContextTrigger />
      <ContextContent />
    </Context>
  ),
};

export const WithUsage: Story = {
  render: (args) => (
    <Context
      {...args}
      defaultOpen
      usage={{ inputTokens: 11_200, outputTokens: 3_100, reasoningTokens: 1_200, cachedInputTokens: 500 }}
      modelId="claude-sonnet-5-5"
    >
      <ContextTrigger />
      <ContextContent>
        <ContextContentBody />
        <ContextContentFooter />
      </ContextContent>
    </Context>
  ),
};

export const Ghost: Story = {
  render: (args) => (
    <Context {...args} usedTokens={150_000}>
      <ContextTrigger variant="ghost" />
      <ContextContent />
    </Context>
  ),
};
