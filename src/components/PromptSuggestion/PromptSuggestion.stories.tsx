import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChartBar, Code, FileText, Globe } from 'lucevias';
import { Chip } from '../Chip/Chip';
import { PromptSuggestion } from './PromptSuggestion';

const meta = {
  title: 'AI/Prompt Suggestion',
  component: PromptSuggestion,
  args: { layout: 'chips' },
  argTypes: { layout: { control: 'inline-radio', options: ['chips', 'cards'] } },
} satisfies Meta<typeof PromptSuggestion>;
export default meta;
type Story = StoryObj<typeof meta>;

const chips = ['Summarize this document', 'Explain this code', 'Globe to Spanish', 'Analyze sales data'];

export const Playground: Story = {
  render: (args) => (
    <PromptSuggestion {...args}>
      {args.layout === 'cards' ? (
        <>
          <PromptSuggestion.Item icon={<FileText aria-hidden />} title="Summarize this document" description="Key points, decisions and open questions." tags={<Chip size="sm">Writing</Chip>} meta="~10 s" />
          <PromptSuggestion.Item icon={<Code aria-hidden />} title="Explain this code" description="Walk through what the function does." />
          <PromptSuggestion.Item icon={<Globe aria-hidden />} title="Globe to Spanish" description="Keep the tone and formatting." />
        </>
      ) : chips.map((c) => <PromptSuggestion.Item key={c} title={c} />)}
    </PromptSuggestion>
  ),
};

export const Chips: Story = {
  render: () => (
    <PromptSuggestion>
      <PromptSuggestion.Header title="What can I help with?" description="Pick a starter or type your own prompt." />
      {chips.map((c) => <PromptSuggestion.Item key={c} title={c} />)}
    </PromptSuggestion>
  ),
};

export const ChipsWithIcons: Story = {
  render: () => (
    <PromptSuggestion>
      <PromptSuggestion.Item icon={<FileText aria-hidden />} title="Summarize this document" />
      <PromptSuggestion.Item icon={<ChartBar aria-hidden />} title="Analyze sales data" />
      <PromptSuggestion.Item isDisabled title="Globe to Spanish" />
    </PromptSuggestion>
  ),
};

export const Cards: Story = {
  render: () => (
    <div style={{ width: 820 }}>
      <PromptSuggestion layout="cards">
        <PromptSuggestion.Header title="What can I help with?" description="Pick a starter or type your own prompt." />
        <PromptSuggestion.Item icon={<FileText aria-hidden />} title="Summarize this document" description="Key points, decisions and open questions." tags={<><Chip size="sm">Writing</Chip><Chip size="sm">PDF</Chip></>} meta="~10 s" />
        <PromptSuggestion.Item icon={<Code aria-hidden />} title="Explain this code" description="Walk through what the function does." />
        <PromptSuggestion.Item icon={<ChartBar aria-hidden />} title="Analyze sales data" description="Trends and outliers by region." isDisabled />
      </PromptSuggestion>
    </div>
  ),
};
