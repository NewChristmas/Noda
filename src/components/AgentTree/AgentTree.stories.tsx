import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Broom, ChartBar, Compass, GlobeSimple, Newspaper, PencilSimple, Translate } from 'lucevias';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { AgentCardStep } from '../AgentCard/AgentCard';
import { Avatar } from '../Avatar/Avatar';
import { Button } from '../Button/Button';
import { AgentTree, type AgentTreeItem } from './AgentTree';

const team: AgentTreeItem = {
  kind: 'person',
  id: 'aleksey',
  name: 'Aleksey Kolesnikov',
  role: 'Asked for a market report',
  avatar: <Avatar name="Aleksey Kolesnikov" />,
  team: [
    {
      id: 'research',
      name: 'Research lead',
      model: 'Claude Opus 5.5',
      avatar: <Avatar icon={<Compass />} color="blue" />,
      status: 'running',
      step: 'Waits for two agents',
      duration: '4:12',
      cost: 0.42,
      team: [
        {
          id: 'prices',
          name: 'Price finder',
          model: 'Claude Haiku 5.5',
          avatar: <Avatar icon={<GlobeSimple />} color="blue" />,
          status: 'running',
          step: 'Opening page 9 of 12',
          duration: '1:24',
          cost: 0.06,
          steps: [
            <AgentCardStep key="1" duration="9s">
              Read the brief
            </AgentCardStep>,
            <AgentCardStep key="2" status="running" duration="1:15">
              Opening 12 pricing pages
            </AgentCardStep>,
          ],
        },
        {
          id: 'news',
          name: 'News reader',
          model: 'Claude Haiku 5.5',
          avatar: <Avatar icon={<Newspaper />} color="blue" />,
          status: 'complete',
          step: 'Found 14 articles',
          duration: '0:52',
          cost: 0.04,
        },
      ],
    },
    {
      id: 'data',
      name: 'Data lead',
      model: 'Claude Sonnet 5.6',
      avatar: <Avatar icon={<ChartBar />} color="teal" />,
      status: 'running',
      step: 'Comparing May and June',
      duration: '3:05',
      cost: 0.18,
      team: [
        {
          id: 'keeper',
          name: 'Data keeper',
          model: 'Claude Haiku 5.5',
          avatar: <Avatar icon={<Broom />} color="orange" />,
          status: 'waiting',
          step: 'Found 1,312 duplicates',
          duration: '5:59',
          cost: 0.09,
          actions: <Button size="sm">Answer</Button>,
        },
      ],
    },
    {
      id: 'writer',
      name: 'Writer',
      model: 'Claude Sonnet 5.6',
      avatar: <Avatar icon={<PencilSimple />} color="purple" />,
      status: 'idle',
      step: 'Starts after the research',
    },
  ],
};

const meta = {
  title: 'AI/Agent Tree',
  component: AgentTree,
  parameters: { layout: 'padded' },
  args: { 'aria-label': 'Market report team', root: team },
  argTypes: {
    root: { control: false },
    layout: { control: 'inline-radio', options: ['auto', 'list'] },
    titleLevel: { control: 'inline-radio', options: [2, 3, 4] },
    collapsedIds: { control: false },
    defaultCollapsedIds: { control: false },
    formatOptions: { control: false },
  },
} satisfies Meta<typeof AgentTree>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Without room for the columns the same tree is a list, as on a phone. */
export const List: Story = {
  decorators: [
    (Story) => (
      <div className="w-full max-w-360">
        <Story />
      </div>
    ),
  ],
};

/** Closed branches keep their size and cost, and say who waits for you. */
export const ClosedBranches: Story = { args: { defaultCollapsedIds: ['research', 'data'] } };

/** The app decides which branches are closed: here a branch closes once its work is done. */
export const Controlled: Story = {
  render: () => {
    const [collapsed, setCollapsed] = useState<string[]>([]);
    const isDone = collapsed.includes('translation');
    const status = isDone ? 'complete' : 'running';
    const avatar = <Avatar icon={<Translate />} color="purple" />;
    return (
      <div className="flex w-full max-w-400 flex-col items-start gap-16">
        <Button size="sm" variant="secondary" onPress={() => setCollapsed(isDone ? [] : ['translation'])}>
          {isDone ? 'Start again' : 'Finish the work'}
        </Button>
        <AgentTree
          aria-label="Translation team"
          layout="list"
          collapsedIds={collapsed}
          onCollapsedChange={setCollapsed}
          root={{
            id: 'translation',
            name: 'Translation lead',
            avatar,
            status,
            step: isDone ? 'Translated 48 screens' : 'Translating 48 screens',
            cost: 0.12,
            team: [
              { id: 'german', name: 'German', avatar, status, step: 'Screens 1 to 24', cost: 0.31 },
              { id: 'french', name: 'French', avatar, status, step: 'Screens 25 to 48', cost: 0.28 },
            ],
          }}
        />
      </div>
    );
  },
};

/** An agent can stand at the top too. `formatOptions` sets the currency. */
export const AgentOnTop: Story = {
  args: {
    'aria-label': 'Release team',
    formatOptions: { style: 'currency', currency: 'EUR' },
    root: {
      id: 'release',
      name: 'Release manager',
      avatar: <Avatar icon={<Compass />} color="blue" />,
      status: 'running',
      step: 'Waits for the release notes',
      cost: 0.24,
      team: [
        {
          id: 'notes',
          name: 'Writer',
          avatar: <Avatar icon={<PencilSimple />} color="purple" />,
          status: 'error',
          step: 'The document is locked',
          cost: 0.03,
          actions: <Button size="sm">Try again</Button>,
        },
        {
          id: 'check',
          name: 'Link checker',
          avatar: <Avatar icon={<GlobeSimple />} color="teal" />,
          status: 'complete',
          step: 'All 214 links work',
          cost: 0.02,
        },
      ],
    },
  },
};

export const BranchInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onCollapsedChange: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('button', { name: /^Aleksey Kolesnikov:.*6 agents · \$0\.79 in total/ }),
    ).toBeVisible();
    const data = canvas.getByRole('button', { name: /^Data lead:.*1 agent · \$0\.27 in total/ });
    await expect(data).toHaveAttribute('aria-expanded', 'true');

    data.focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onCollapsedChange).toHaveBeenLastCalledWith(['data']);
    // The question of the hidden agent is still seen.
    await expect(canvas.getByText('1 needs you')).toBeVisible();
    await waitFor(() => expect(canvas.queryByRole('article', { name: 'Data keeper' })).toBeNull());
    // The other branches stay as they were.
    await expect(canvas.getByRole('article', { name: 'Price finder' })).toBeVisible();

    await userEvent.keyboard('{Enter}');
    await expect(args.onCollapsedChange).toHaveBeenLastCalledWith([]);
    await expect(await canvas.findByRole('article', { name: 'Data keeper' })).toBeVisible();
    await expect(canvas.queryByText('1 needs you')).toBeNull();
  },
};

export const LayoutInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => {
    const [width, setWidth] = useState(900);
    return (
      <>
        <Button onPress={() => setWidth(360)}>Narrow</Button>
        <div style={{ width }}>
          <AgentTree {...args} />
        </div>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = (name: string) => canvas.getByRole('article', { name }).getBoundingClientRect();
    await expect(box('Research lead').top).toBe(box('Writer').top);

    await userEvent.click(canvas.getByRole('button', { name: 'Price finder' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Narrow' }));
    await waitFor(() => expect(box('Writer').top).toBeGreaterThan(box('Research lead').bottom));
    // The same cards, so the one that was open still is.
    await expect(canvas.getByRole('button', { name: 'Price finder' })).toHaveAttribute('aria-expanded', 'true');
  },
};
