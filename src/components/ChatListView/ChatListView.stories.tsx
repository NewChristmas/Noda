import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { DotsThree } from 'lucevias';
import { IconButton } from '../IconButton/IconButton';
import { ChatListView } from './ChatListView';

const groups = [
  {
    title: 'Today',
    rows: [
      { id: 'stream', title: 'Streaming chat in React', preview: 'Use a streaming route on the server…', meta: '2h' },
      { id: 'brief', title: 'Q3 brief review', preview: 'Three gaps in onboarding and pricing.', meta: '5h' },
    ],
  },
  {
    title: 'Yesterday',
    rows: [
      { id: 'notes', title: 'Translate release notes', preview: 'Spanish and German drafts are ready.', meta: '1d' },
      { id: 'sql', title: 'SQL for weekly retention', preview: 'Grouped by signup cohort.', meta: '1d' },
    ],
  },
  {
    title: 'Last 7 days',
    rows: [{ id: 'icons', title: 'Icon audit', preview: '12 icons need a filled variant.', meta: '4d' }],
  },
];

const meta = {
  title: 'AI/Chat List View',
  component: ChatListView,
  args: { variant: 'default', selectedKey: 'stream' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['default', 'compact'] },
    selectedKey: { control: 'text' },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="w-280">
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <ChatListView {...args}>
      {groups.map((g) => (
        <ChatListView.Section key={g.title} title={g.title}>
          {g.rows.map((r) => (
            <ChatListView.Item key={r.id} id={r.id} href={`#${r.id}`}>
              <ChatListView.Icon />
              <ChatListView.Title>{r.title}</ChatListView.Title>
              <ChatListView.Preview>{r.preview}</ChatListView.Preview>
              <ChatListView.Meta>{r.meta}</ChatListView.Meta>
            </ChatListView.Item>
          ))}
        </ChatListView.Section>
      ))}
    </ChatListView>
  ),
} satisfies Meta<typeof ChatListView>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Compact: Story = { args: { variant: 'compact' } };
export const NoneSelected: Story = { args: { selectedKey: null } };

export const WithRowActions: Story = {
  render: (args) => (
    <ChatListView {...args}>
      <ChatListView.Section title="Today">
        {groups[0].rows.map((r) => (
          <ChatListView.Item
            key={r.id}
            id={r.id}
            href={`#${r.id}`}
            actions={
              <IconButton variant="ghost" size="sm" aria-label={`More actions for ${r.title}`} icon={<DotsThree />} />
            }
          >
            <ChatListView.Icon />
            <ChatListView.Title>{r.title}</ChatListView.Title>
            <ChatListView.Preview>{r.preview}</ChatListView.Preview>
            <ChatListView.Meta>{r.meta}</ChatListView.Meta>
          </ChatListView.Item>
        ))}
      </ChatListView.Section>
    </ChatListView>
  ),
};

/** Controlled selection: pressing a row makes it the open thread. */
export const Controlled: Story = {
  render: function Render(args) {
    const [key, setKey] = useState<unknown>('stream');
    return (
      <ChatListView {...args} selectedKey={key as string} onSelectionChange={setKey}>
        <ChatListView.Section title="Today">
          {groups[0].rows.map((r) => (
            <ChatListView.Item key={r.id} id={r.id}>
              <ChatListView.Icon />
              <ChatListView.Title>{r.title}</ChatListView.Title>
              <ChatListView.Preview>{r.preview}</ChatListView.Preview>
              <ChatListView.Meta>{r.meta}</ChatListView.Meta>
            </ChatListView.Item>
          ))}
        </ChatListView.Section>
      </ChatListView>
    );
  },
};

/** Test-only: runs the interaction of Controlled; hidden from the sidebar and docs. */
export const ControlledInteraction: Story = {
  ...Controlled,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('link', { name: /Q3 brief review/ }));
    await expect(c.getByRole('link', { name: /Q3 brief review/ })).toHaveAttribute('aria-current', 'page');
  },
};
