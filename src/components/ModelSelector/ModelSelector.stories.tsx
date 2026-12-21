import type { Meta, StoryObj } from '@storybook/react-vite';
import { ModelSelector, type ModelProvider } from './ModelSelector';

const providers: ModelProvider[] = [
  {
    name: 'OpenAI',
    models: [
      { id: 'gpt-5', name: 'GPT-5' },
      { id: 'gpt-5-mini', name: 'GPT-5 mini' },
    ],
  },
  {
    name: 'Anthropic',
    models: [
      { id: 'claude-sonnet-4-5', name: 'Claude Sonnet 4.5' },
      { id: 'claude-haiku-4-5', name: 'Claude Haiku 4.5' },
    ],
  },
];

const meta = {
  title: 'AI/Model Selector',
  component: ModelSelector,
  args: { providers },
  argTypes: {
    open: { control: 'inline-radio', options: [undefined, null, 'model', 'effort'] },
    providers: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-280 w-full justify-center p-24">
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { story: { inline: false, iframeHeight: 320 } } },
} satisfies Meta<typeof ModelSelector>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Filled: Story = { args: { defaultValue: 'Rename asChild to render in every file' } };
export const ModelMenuOpen: Story = { args: { defaultOpen: 'model' } };
export const EffortMenuOpen: Story = { args: { defaultOpen: 'effort' } };
