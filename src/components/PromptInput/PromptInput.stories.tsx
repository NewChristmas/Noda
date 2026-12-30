import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Globe, MagnifyingGlass, Microphone, Paperclip } from 'lucevias';
import { ChatAttachment } from '../ChatAttachment/ChatAttachment';
import { PromptInput, type PromptInputLayout, type PromptInputStatus } from './PromptInput';
import { expect, fn, screen, userEvent, within } from 'storybook/test';
import { opened } from '../../../.storybook/opened';

const meta = {
  title: 'AI/Prompt Input',
  component: PromptInput,
  args: { variant: 'primary', layout: 'stacked', placeholder: 'What do you want to know?', defaultValue: '' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary'] },
    layout: { control: 'inline-radio', options: ['stacked', 'compact', 'inline'] },
    status: { control: 'select', options: [undefined, 'empty', 'filled', 'submitted', 'streaming', 'error'] },
  },
  decorators: [
    (Story) => (
      <div className="w-640 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PromptInput>;
export default meta;
type Story = StoryObj<typeof meta>;

const attach = <PromptInput.Action icon={<Paperclip aria-hidden />} aria-label="Attach file" />;
const voice = <PromptInput.Action end icon={<Microphone aria-hidden />} aria-label="Voice input" />;
const quote = 'Compare the Q3 brief with the screenshot and list what is missing from the onboarding flow.';

export const Playground: Story = {
  args: { defaultValue: quote },
  render: (args) => (
    <PromptInput {...args}>
      {attach}
      <PromptInput.Action icon={<MagnifyingGlass aria-hidden />} aria-label="Search the web" />
      <PromptInput.Action icon={null} label="Model" aria-label="Choose model" />
      {voice}
      <PromptInput.Footer>AI can make mistakes. Check important info.</PromptInput.Footer>
    </PromptInput>
  ),
};

export const Layouts: Story = {
  render: () => (
    <div className="flex flex-col gap-24">
      {(['stacked', 'compact', 'inline'] as PromptInputLayout[]).map((layout) => (
        <PromptInput key={layout} layout={layout}>
          {attach}
          {voice}
        </PromptInput>
      ))}
    </div>
  ),
};

export const Secondary: Story = {
  args: { variant: 'secondary' },
  render: (args) => (
    <PromptInput {...args}>
      {attach}
      {voice}
    </PromptInput>
  ),
};

export const Statuses: Story = {
  render: () => (
    <div className="flex flex-col gap-24">
      {(['empty', 'filled', 'submitted', 'streaming', 'error'] as PromptInputStatus[]).map((status) => (
        <PromptInput
          key={status}
          status={status}
          defaultValue={status === 'empty' ? '' : 'Summarize the open questions'}
        >
          {attach}
          {voice}
        </PromptInput>
      ))}
    </div>
  ),
};

export const WithAttachments: Story = {
  args: { defaultValue: quote },
  render: (args) => (
    <PromptInput {...args}>
      <PromptInput.Attachments>
        <ChatAttachment mediaType="document" name="brief.pdf" size="PDF · 824 KB" isPdf onRemove={() => {}} />
        <ChatAttachment mediaType="document" name="notes.txt" size="TXT · 3 KB" onRemove={() => {}} />
      </PromptInput.Attachments>
      {attach}
      {voice}
    </PromptInput>
  ),
};

export const ModelAndTools: Story = {
  args: { defaultValue: 'Find recent papers on streaming UIs' },
  render: (args) => (
    <PromptInput {...args}>
      {attach}
      <PromptInput.Action icon={<Globe aria-hidden />} aria-label="Web search" />
      <PromptInput.Action icon={null} label="Model" aria-label="Choose model" />
    </PromptInput>
  ),
};

export const WithQueue: Story = {
  render: () => {
    const [items, setItems] = useState(['Then draft a reply to the team', 'Summarize the open questions']);
    const move = (i: number, d: -1 | 1) =>
      setItems((l) => {
        const j = i + d;
        if (j < 0 || j >= l.length) return l;
        const n = [...l];
        [n[i], n[j]] = [n[j], n[i]];
        return n;
      });
    return (
      <div className="flex flex-col gap-8">
        <PromptInput.Queue>
          {items.map((t, i) => (
            <PromptInput.Queue.Item
              key={t}
              onMove={(d) => move(i, d)}
              onEdit={() => {}}
              onRemove={() => setItems((l) => l.filter((x) => x !== t))}
            >
              {t}
            </PromptInput.Queue.Item>
          ))}
        </PromptInput.Queue>
        <PromptInput status="streaming" layout="compact" defaultValue="">
          {attach}
        </PromptInput>
      </div>
    );
  },
};

/** Test-only: the handle opens a menu, and Alt + arrows still move the prompt. */
export const QueueInteraction: Story = {
  ...WithQueue,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const handle = () => c.getByRole('button', { name: 'Move Summarize the open questions' });
    handle().focus();
    await userEvent.keyboard('{Alt>}{ArrowUp}{/Alt}');
    await expect(c.getByRole('status')).toHaveTextContent('Moved to position 1 of 2');
    await expect(c.getAllByRole('listitem')[0]).toHaveTextContent('Summarize');
    handle().focus();
    await userEvent.keyboard('{Enter}');
    await opened('menu', 'Move Summarize the open questions'); // axe looks at the open menu
    await expect(screen.getByRole('menuitem', { name: 'Move down' })).toHaveFocus();
  },
};

export const Tokens: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-8">
      <PromptInput.Token type="mention">@design-team</PromptInput.Token>
      <PromptInput.Token type="command">/summarize</PromptInput.Token>
      <PromptInput.Token type="file">brief.pdf</PromptInput.Token>
      <PromptInput.Token type="mention" isSelected>
        @design-team
      </PromptInput.Token>
    </div>
  ),
};

export const PromptInputInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { defaultValue: '', onSubmit: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const send = c.getByRole('button', { name: 'Send' });
    await expect(send).toBeDisabled();
    await userEvent.type(c.getByRole('textbox', { name: 'Message' }), 'Hello');
    await expect(send).toBeEnabled();
    await userEvent.click(send);
    await expect(args.onSubmit).toHaveBeenCalledWith('Hello');
  },
};

export const PromptInputStreamingInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { status: 'streaming', onStop: fn() },
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Stop generating' }));
    await expect(args.onStop).toHaveBeenCalledTimes(1);
  },
};
