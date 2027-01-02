import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChartBar, EnvelopeSimple, FileText, GlobeSimple, PencilSimple, Users } from 'lucevias';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { LiveStatus, type LiveStatusStatus, type LiveStatusStep } from './LiveStatus';

const research: LiveStatusStep[] = [
  { id: 'brief', label: 'Read the brief', icon: <FileText />, duration: '9s' },
  { id: 'pages', label: 'Opened 12 pricing pages', icon: <GlobeSimple />, duration: '31s' },
  { id: 'prices', label: 'Comparing prices of five competitors', icon: <ChartBar />, duration: '44s' },
];

const meta = {
  title: 'AI/Live Status',
  component: LiveStatus,
  args: {
    name: 'Researcher',
    steps: research,
    status: 'running',
    duration: '1:24',
    onPauseChange: fn(),
    onStop: fn(),
  },
  argTypes: {
    status: { control: 'inline-radio', options: ['running', 'waiting', 'paused', 'complete', 'error'] },
    placement: { control: 'inline-radio', options: ['top', 'bottom'] },
    align: { control: 'inline-radio', options: ['start', 'center', 'end'] },
    open: { control: 'boolean' },
    steps: { control: false },
    actions: { control: false },
  },
} satisfies Meta<typeof LiveStatus>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Room for the open panel: it covers what is under the pill and doesn't push it. */
const room: Story['decorators'] = [
  (Story) => (
    <div className="h-280 w-full">
      <Story />
    </div>
  ),
];

export const Playground: Story = { decorators: room };

/** Open: the last steps, and the work can be paused or stopped. */
export const Open: Story = { decorators: room, args: { defaultOpen: true } };

const task: (LiveStatusStep & { done: string })[] = [
  { id: 'guests', label: 'Reading the guest list', done: 'Read the guest list', icon: <Users /> },
  { id: 'letter', label: 'Writing the invitation', done: 'Wrote the invitation', icon: <PencilSimple /> },
  { id: 'send', label: 'Sending', done: 'Sent 24 invitations', icon: <EnvelopeSimple />, progress: 0 },
];
/** Seconds each step takes. Sending starts after the answer. */
const lengths = [3, 3, 4];

/** Press “Invite the team” and watch: the pill takes the size of every step, asks before it sends, and says what came out. */
export const Steps: Story = {
  decorators: room,
  render: () => {
    const [seconds, setSeconds] = useState<number>();
    const [isPaused, setPaused] = useState(false);
    const [isAllowed, setAllowed] = useState(false);
    const asksAt = lengths[0] + lengths[1];
    const end = asksAt + lengths[2];
    const isWaiting = seconds === asksAt && !isAllowed;
    const ticks = seconds !== undefined && seconds < end && !isPaused && !isWaiting;
    useEffect(() => {
      if (!ticks) return;
      const timer = setInterval(() => setSeconds((s) => (s ?? 0) + 1), 1000);
      return () => clearInterval(timer);
    }, [ticks]);

    if (seconds === undefined)
      return (
        <div className="flex justify-center">
          <Button onPress={() => setSeconds(0)}>Invite the team</Button>
        </div>
      );
    const index = seconds < lengths[0] ? 0 : seconds < asksAt || isWaiting ? 1 : 2;
    const isDone = seconds >= end;
    const status: LiveStatusStatus = isDone ? 'complete' : isWaiting ? 'waiting' : isPaused ? 'paused' : 'running';
    const steps = task.slice(0, index + 1).map((step, i) => ({
      ...step,
      label: i < index || isDone || isWaiting ? step.done : step.label,
      progress: i === 2 ? ((seconds - asksAt) / lengths[2]) * 100 : undefined,
    }));
    return (
      <LiveStatus
        name="Assistant"
        steps={steps}
        status={status}
        duration={`0:${String(seconds).padStart(2, '0')}`}
        request={isWaiting && 'Send it to 24 people?'}
        actions={
          isWaiting && (
            <Button size="sm" onPress={() => setAllowed(true)}>
              Send
            </Button>
          )
        }
        onPauseChange={setPaused}
        onStop={() => {
          setSeconds(undefined);
          setPaused(false);
          setAllowed(false);
        }}
      />
    );
  },
};

/** Every status, closed. Without more steps and controls the pill is only a line. */
export const Statuses: Story = {
  render: () => (
    <div className="flex flex-col gap-16">
      <LiveStatus name="Working" status="running" steps={[{ id: '1', label: 'Reading the brief' }]} duration="0:09" />
      <LiveStatus
        name="Working with a tool"
        status="running"
        steps={[{ id: '1', label: 'Opening pricing pages', icon: <GlobeSimple /> }]}
        duration="0:31"
      />
      <LiveStatus
        name="Working with a known end"
        status="running"
        steps={[{ id: '1', label: 'Sending invitations', icon: <EnvelopeSimple />, progress: 64 }]}
      />
      <LiveStatus name="Paused" status="paused" steps={[{ id: '1', label: 'Writing the summary' }]} duration="1:24" />
      <LiveStatus name="Waiting" status="waiting" steps={[{ id: '1', label: 'Asks for access to the calendar' }]} />
      <LiveStatus name="Done" status="complete" steps={[{ id: '1', label: 'Found 14 prices' }]} duration="1:52" />
      <LiveStatus name="Failed" status="error" steps={[{ id: '1', label: 'The site did not answer' }]} />
    </div>
  ),
};

/** The question makes the pill taller, so the answer is at hand without opening it. */
export const NeedsYou: Story = {
  args: {
    name: 'Data keeper',
    status: 'waiting',
    steps: [
      { id: 'read', label: 'Read 8,540 contacts', duration: '2:10' },
      { id: 'found', label: 'Found 1,312 duplicates', duration: '3:49' },
    ],
    duration: '5:59',
    request: 'Merge them? The newest phone and email stay in each contact.',
    actions: (
      <>
        <Button size="sm">Merge contacts</Button>
        <Button size="sm" variant="secondary">
          Not now
        </Button>
      </>
    ),
  },
  decorators: [
    (Story) => (
      <div className="h-160 w-full">
        <Story />
      </div>
    ),
  ],
};

/** At the bottom of a screen the pill opens upwards. Place it with `className`. */
export const OverAScreen: Story = {
  args: { placement: 'bottom', className: 'absolute inset-x-0 bottom-16 px-16' },
  render: (args) => (
    <div className="relative mx-auto h-400 w-full max-w-400 overflow-hidden rounded-(--shape-card-container) bg-secondary p-24">
      <h3 className="m-0 text-p1 font-medium">Market report</h3>
      <p className="mt-8 mb-0 text-p2 text-secondary">
        Five services sell the same plan at different prices. The cheapest one leaves out support, and two of them ask
        for a yearly contract.
      </p>
      <LiveStatus {...args} />
    </div>
  ),
};

/** More steps than the panel shows: the rest is a count. */
export const ManySteps: Story = {
  decorators: room,
  args: {
    defaultOpen: true,
    maxSteps: 3,
    steps: [
      { id: 'plan', label: 'Made a plan' },
      { id: 'search', label: 'Searched the web' },
      ...research.slice(0, 2),
      { id: 'blocked', label: 'Could not open one page', isFailed: true, duration: '8s' },
      research[2],
    ],
  },
};

export const OpenInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  decorators: room,
  args: { onOpenChange: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const pill = canvas.getByRole('button', { name: /^Researcher: Comparing prices of five competitors/ });
    await expect(pill).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.queryByRole('list')).toBeNull();

    pill.focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true);
    await expect(within(canvas.getByRole('list', { name: 'Steps' })).getAllByRole('listitem')).toHaveLength(3);
    await userEvent.click(canvas.getByRole('button', { name: 'Pause' }));
    await expect(args.onPauseChange).toHaveBeenLastCalledWith(true);

    // Escape works from any control inside, and the focus goes back to the pill.
    await userEvent.keyboard('{Escape}');
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
    await expect(canvas.queryByRole('list')).toBeNull();
    await expect(pill).toHaveFocus();
  },
};

/** The pill grows to the panel and back, and what is under it stays in place. */
export const MorphInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  decorators: room,
  render: (args) => (
    <>
      <LiveStatus {...args} />
      <p className="m-0">Under the pill</p>
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const surface = canvas.getByRole('group', { name: 'Researcher' });
    const { top } = canvas.getByText('Under the pill').getBoundingClientRect();
    await waitFor(() =>
      expect(
        surface
          .getAnimations({ subtree: true })
          .every((a) => a.playState !== 'running' || a.effect?.getTiming().iterations === Infinity),
      ).toBe(true),
    );
    const closed = surface.offsetHeight;
    await userEvent.click(canvas.getByRole('button'));
    await waitFor(() => expect(surface.offsetHeight).toBeGreaterThan(closed * 3));
    await expect(canvas.getByText('Under the pill').getBoundingClientRect().top).toBe(top);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(surface.offsetHeight).toBe(closed));
  },
};

/** Stop takes its button away, and the focus stays in the pill. */
export const StopInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  decorators: room,
  render: (args) => {
    const [status, setStatus] = useState<LiveStatusStatus>('running');
    return (
      <LiveStatus
        {...args}
        defaultOpen
        status={status}
        onPauseChange={(isPaused) => setStatus(isPaused ? 'paused' : 'running')}
        onStop={() => setStatus('error')}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Pause' }));
    await expect(canvas.getByRole('button', { name: 'Resume' })).toHaveFocus();
    await expect(canvas.getByRole('status')).toHaveTextContent('Researcher: Paused');
    await userEvent.click(canvas.getByRole('button', { name: 'Stop' }));
    await expect(canvas.queryByRole('button', { name: 'Stop' })).toBeNull();
    await expect(canvas.getByRole('button', { name: /^Researcher/ })).toHaveFocus();
    await expect(canvas.getByRole('status')).toHaveTextContent('Researcher: Failed');
  },
};

/** One step and no controls: there is nothing to open. */
export const PlainInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { steps: research.slice(0, 1), onPauseChange: undefined, onStop: undefined },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('button')).toBeNull();
  },
};
