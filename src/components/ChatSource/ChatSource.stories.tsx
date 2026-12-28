import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { opened } from '../../../.storybook/opened';
import { ChatSource, ChatSources, type ChatSourceProps } from './ChatSource';

const sources: ChatSourceProps[] = [
  {
    title: 'tailwindcss.com',
    href: 'https://tailwindcss.com',
    pageTitle: 'Tailwind CSS',
    description: 'A utility-first CSS framework for rapidly building custom user interfaces.',
  },
  {
    title: 'github.com',
    href: 'https://github.com',
    pageTitle: 'GitHub',
    description: 'Where the world builds software.',
  },
  {
    title: 'react.dev',
    href: 'https://react.dev',
    pageTitle: 'React – The library for web and native user interfaces',
    description: 'Build user interfaces out of individual pieces called components.',
  },
  { sourceType: 'document', title: 'brief.pdf', pageTitle: 'brief.pdf', description: 'PDF · 824 KB' },
];

const meta = {
  title: 'AI/Chat Source',
  component: ChatSource,
  args: { sourceType: 'url', ...sources[2], showPreview: true },
  argTypes: { sourceType: { control: 'inline-radio', options: ['url', 'document'] } },
  decorators: [
    (Story) => (
      <div className="flex min-h-200 items-end p-24">
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { story: { inline: false, iframeHeight: 320 } } },
} satisfies Meta<typeof ChatSource>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Chips: Story = {
  render: () => (
    <div className="flex flex-wrap gap-8">
      {sources.map((s) => (
        <ChatSource key={s.title} {...s} showPreview={false} />
      ))}
    </div>
  ),
};

export const Preview: Story = {
  render: () => (
    <div className="w-300 rounded-(--shape-chat-source-preview-container) border border-secondary bg-primary shadow-3">
      <div className="flex flex-col gap-4 p-12">
        <span className="flex items-center gap-8 text-c2 text-tertiary">
          <ChatSource.Icon title="react.dev" />
          react.dev
        </span>
        <span className="text-p2 font-medium text-primary">React – The library for web and native user interfaces</span>
        <span className="text-p3 text-secondary">
          Build user interfaces out of individual pieces called components.
        </span>
      </div>
    </div>
  ),
};

export const Grouped: Story = {
  render: () => (
    <div className="flex flex-col gap-24">
      <ChatSources sources={sources} />
      <ChatSources sources={sources} defaultExpanded />
      <ChatSources sources={sources} trigger="label" defaultExpanded />
    </div>
  ),
};

/** Test-only: ends with the preview card open, for the axe check. */
export const PreviewOpenInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole('link', { name: 'Source: react.dev' })).toHaveFocus();
    await expect(await opened('dialog')).toHaveTextContent('Build user interfaces');
  },
};
