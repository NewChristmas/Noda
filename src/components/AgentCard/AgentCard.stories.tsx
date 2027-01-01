import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Broom, ChartBar, GlobeSimple, PencilSimple } from 'lucevias';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Avatar } from '../Avatar/Avatar';
import { Button } from '../Button/Button';
import { AgentCard, AgentCardStep, type AgentCardStatus } from './AgentCard';

const meta = {
  title: 'AI/Agent Card',
  component: AgentCard,
  subcomponents: { AgentCardStep } as never,
  args: {
    name: 'Researcher',
    model: 'Claude Opus 5.5',
    status: 'running',
    step: 'Comparing prices of five competitors',
    duration: '1:24',
    cost: '$0.42',
    usedTokens: 58_000,
    maxTokens: 200_000,
    defaultOpen: true,
    avatar: <Avatar icon={<GlobeSimple />} color="blue" />,
    children: [
      <AgentCardStep key="1" duration="9s">
        Read the brief
      </AgentCardStep>,
      <AgentCardStep key="2" duration="31s">
        Opened 12 pricing pages
      </AgentCardStep>,
      <AgentCardStep key="3" status="running" duration="44s">
        Comparing prices of five competitors
      </AgentCardStep>,
      <AgentCardStep key="4" status="pending">
        Write a summary with sources
      </AgentCardStep>,
    ],
  },
  argTypes: {
    status: { control: 'inline-radio', options: ['idle', 'running', 'waiting', 'paused', 'complete', 'error'] },
    titleLevel: { control: 'inline-radio', options: [2, 3, 4] },
    open: { control: 'boolean' },
    avatar: { control: false },
    actions: { control: false },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-400">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AgentCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Closed: who and how it goes, what happens now, and what it cost so far. */
export const Closed: Story = { args: { defaultOpen: false } };

/** The question and its buttons stay in view when the card is closed. */
export const NeedsYou: Story = {
  render: () => {
    const [answer, setAnswer] = useState<'yes' | 'no'>();
    const status: AgentCardStatus = !answer ? 'waiting' : answer === 'yes' ? 'running' : 'paused';
    return (
      <AgentCard
        name="Data keeper"
        model="Claude Sonnet 5.6"
        avatar={<Avatar icon={<Broom />} color="orange" />}
        status={status}
        step={
          !answer
            ? 'Found 1,312 duplicate contacts'
            : answer === 'yes'
              ? 'Merging 1,312 contacts'
              : 'Stopped before the merge'
        }
        duration="5:59"
        cost="$0.18"
        request={answer ? undefined : 'Merge the duplicates? The newest phone and email stay in each contact.'}
        actions={
          answer ? undefined : (
            <>
              <Button size="sm" onPress={() => setAnswer('yes')}>
                Merge contacts
              </Button>
              <Button size="sm" variant="secondary" onPress={() => setAnswer('no')}>
                Not now
              </Button>
            </>
          )
        }
      >
        <AgentCardStep duration="2:10">Read 8,540 contacts</AgentCardStep>
        <AgentCardStep duration="3:49">Found 1,312 duplicates</AgentCardStep>
        <AgentCardStep status={answer === 'yes' ? 'running' : 'pending'}>
          {answer === 'yes' ? 'Merging the duplicates' : 'Merge the duplicates'}
        </AgentCardStep>
      </AgentCard>
    );
  },
};

/** Done: the line says what came out of it. */
export const Done: Story = {
  args: {
    name: 'Analyst',
    model: 'Claude Haiku 5.5',
    avatar: <Avatar icon={<ChartBar />} color="teal" />,
    status: 'complete',
    step: 'Spending is down 8% from May',
    duration: '0:52',
    cost: '$0.06',
    usedTokens: 21_400,
    children: [
      <AgentCardStep key="1" duration="14s">
        Loaded 420 payments
      </AgentCardStep>,
      <AgentCardStep key="2" duration="38s">
        Compared May and June
      </AgentCardStep>,
    ],
    actions: (
      <Button size="sm" variant="secondary">
        Open the report
      </Button>
    ),
  },
};

/** Failed: the line says why, the button offers a way out. */
export const Failed: Story = {
  args: {
    name: 'Writer',
    model: 'Claude Sonnet 5.6',
    avatar: <Avatar icon={<PencilSimple />} color="purple" />,
    status: 'error',
    step: 'The document is locked by another person',
    duration: '0:37',
    cost: '$0.03',
    usedTokens: undefined,
    children: [
      <AgentCardStep key="1" duration="35s">
        Wrote the release notes
      </AgentCardStep>,
      <AgentCardStep key="2" status="error" duration="2s">
        Failed to save Release notes
      </AgentCardStep>,
    ],
    actions: <Button size="sm">Try again</Button>,
  },
};

/** Several agents, closed: each one opens by itself. */
export const Team: Story = {
  render: () => (
    <ul aria-label="Agents" className="m-0 flex list-none flex-col gap-8 p-0">
      <li>
        <AgentCard
          name="Data keeper"
          model="Claude Sonnet 5.6"
          avatar={<Avatar icon={<Broom />} color="orange" />}
          status="waiting"
          step="Found 1,312 duplicate contacts"
          duration="5:59"
          cost="$0.18"
          actions={<Button size="sm">Answer</Button>}
        >
          <AgentCardStep duration="2:10">Read 8,540 contacts</AgentCardStep>
          <AgentCardStep duration="3:49">Found 1,312 duplicates</AgentCardStep>
        </AgentCard>
      </li>
      <li>
        <AgentCard
          name="Researcher"
          model="Claude Opus 5.5"
          avatar={<Avatar icon={<GlobeSimple />} color="blue" />}
          status="running"
          step="Comparing prices of five competitors"
          duration="1:24"
          cost="$0.42"
        >
          <AgentCardStep duration="40s">Opened 12 pricing pages</AgentCardStep>
          <AgentCardStep status="running" duration="44s">
            Comparing prices of five competitors
          </AgentCardStep>
        </AgentCard>
      </li>
      <li>
        <AgentCard
          name="Analyst"
          model="Claude Haiku 5.5"
          avatar={<Avatar icon={<ChartBar />} color="teal" />}
          status="complete"
          step="Spending is down 8% from May"
          duration="0:52"
          cost="$0.06"
        >
          <AgentCardStep duration="52s">Compared May and June</AgentCardStep>
        </AgentCard>
      </li>
      <li>
        <AgentCard
          name="Writer"
          model="Claude Sonnet 5.6"
          avatar={<Avatar icon={<PencilSimple />} color="purple" />}
          status="idle"
          step="Waits for the summary"
        />
      </li>
    </ul>
  ),
};

/** Every status, in the smallest form: a name and one line. */
export const Statuses: Story = {
  render: () => (
    <div className="flex flex-col gap-8">
      <AgentCard name="Idle" status="idle" step="Ready for a task" />
      <AgentCard name="Working" status="running" step="Reading the brief" />
      <AgentCard name="Waiting" status="waiting" step="Asks for access to the calendar" />
      <AgentCard name="Paused" status="paused" step="Paused by you" />
      <AgentCard name="Done" status="complete" step="Found 14 prices" />
      <AgentCard name="Failed" status="error" step="The site did not answer" />
    </div>
  ),
};

export const OpenInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    defaultOpen: false,
    onOpenChange: fn(),
    status: 'waiting',
    request: 'Publish the comparison?',
    actions: <Button size="sm">Publish</Button>,
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Researcher' });
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    // The answer is at hand without opening the card, and pressing it doesn't open it.
    await userEvent.click(canvas.getByRole('button', { name: 'Publish' }));
    await expect(args.onOpenChange).not.toHaveBeenCalled();
    await expect(canvas.queryByRole('list', { name: 'Steps' })).toBeNull();

    // The whole header is the button, not only the name.
    const { right, bottom } = canvas.getByText('$0.42').getBoundingClientRect();
    await expect(document.elementFromPoint(right - 2, bottom - 2)?.closest('button')).toBe(trigger);

    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true);
    await expect(await canvas.findByRole('list', { name: 'Steps' })).toBeVisible();
    await expect(canvas.getByRole('progressbar', { name: 'Context' })).toHaveAttribute('aria-valuetext', '58k / 200k');
  },
};

export const AnswerInteraction: Story = {
  ...NeedsYou,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('status')).toHaveTextContent('Data keeper: Needs you');
    await userEvent.click(canvas.getByRole('button', { name: 'Merge contacts' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('Data keeper: Working');
    await expect(canvas.queryByRole('button', { name: 'Merge contacts' })).toBeNull();
  },
};

/** Nothing to show inside: the name is not a button. */
export const PlainInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { children: undefined, usedTokens: undefined, maxTokens: undefined },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('button')).toBeNull();
  },
};
