import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import {
  ArrowClockwise,
  ChartBar,
  ChatCircle,
  Check,
  CheckCircle,
  CircleNotch,
  EnvelopeSimple,
  Eye,
  Hand,
  MagnifyingGlass,
  Pause,
  PencilSimple,
  Play,
  Plus,
  WarningCircle,
} from 'lucevias';
import { ActivityFeed, ActivityFeedItem } from '../../components/ActivityFeed/ActivityFeed';
import { AgentCard, AgentCardStep, type AgentCardStatus } from '../../components/AgentCard/AgentCard';
import { Avatar, type AvatarColor } from '../../components/Avatar/Avatar';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';
import { CloseButton } from '../../components/CloseButton/CloseButton';
import { Companion } from '../../components/Companion/Companion';
import { Disclosure } from '../../components/Disclosure/Disclosure';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { Kanban, type KanbanCardData, type KanbanColor, type KanbanColumnData } from '../../components/Kanban/Kanban';
import { ListBoxItem } from '../../components/ListBox/ListBox';
import { ListView } from '../../components/ListView/ListView';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { RadioButton, RadioButtonGroup } from '../../components/RadioButton/RadioButton';
import { ResponsiveDialog } from '../../components/ResponsiveDialog/ResponsiveDialog';
import { SectionHeader } from '../../components/SectionHeader/SectionHeader';
import { Select } from '../../components/Select/Select';
import { TextArea } from '../../components/TextArea/TextArea';
import { toast, ToastRegion } from '../../components/Toast/Toast';
import { AgentsFrame, usd } from './parts';

type Agent = 'Researcher' | 'Analyst' | 'Writer' | 'Mail assistant';
const agents: Record<Agent, { icon: ReactNode; color: AvatarColor }> = {
  Researcher: { icon: <MagnifyingGlass />, color: 'blue' },
  Analyst: { icon: <ChartBar />, color: 'teal' },
  Writer: { icon: <PencilSimple />, color: 'purple' },
  'Mail assistant': { icon: <EnvelopeSimple />, color: 'orange' },
};

type Place = 'you' | 'working' | 'done';
const places: { id: Place; title: string; color: KanbanColor; empty: string }[] = [
  { id: 'you', title: 'Needs you', color: 'orange', empty: 'Nothing waits for you' },
  { id: 'working', title: 'Working', color: 'blue', empty: 'No agent is working' },
  { id: 'done', title: 'Done', color: 'green', empty: 'Nothing finished yet' },
];

/** Why a task stands still. Each reason has its own way on. */
type Reason = 'question' | 'approval' | 'failed' | 'paused';
const reasons: Record<Reason, { label: string; color: KanbanColor; icon: ReactNode; action: string }> = {
  question: { label: 'Question', color: 'orange', icon: <ChatCircle />, action: 'Answer' },
  approval: { label: 'Approval', color: 'orange', icon: <Eye />, action: 'Review' },
  failed: { label: 'Failed', color: 'red', icon: <ArrowClockwise />, action: 'Try again' },
  paused: { label: 'Paused', color: 'neutral', icon: <Play />, action: 'Continue' },
};

interface Task extends KanbanCardData {
  place: Place;
  agent: Agent;
  /** Only in “Needs you”. */
  reason?: Reason;
  /** The last thing that happened: a question, a step or the outcome. */
  log: string;
  /** What is done so far. */
  steps: string[];
  time: string;
  cost: number;
  /** Ready answers to a question. */
  options?: { title: string; description: string }[];
  /** What the agent wants to do, in full. */
  draft?: string;
}

const start: Task[] = [
  {
    id: 'contacts',
    title: 'Merge duplicate contacts',
    place: 'you',
    agent: 'Analyst',
    reason: 'question',
    log: 'Two records have different phone numbers. Which one should I keep?',
    steps: ['Read 8,940 contacts', 'Found 1,312 duplicates'],
    time: '18 min',
    cost: 0.64,
    options: [
      { title: 'The newest one', description: 'The old number goes to the notes' },
      { title: 'Both', description: 'The newest one becomes the main number' },
    ],
  },
  {
    id: 'invite',
    title: 'Invite customers to the webinar',
    place: 'you',
    agent: 'Mail assistant',
    reason: 'approval',
    log: 'The email to 214 customers is ready to go',
    steps: ['Picked 214 customers who asked about reports', 'Wrote the email'],
    time: '6 min',
    cost: 0.21,
    draft:
      'Hi! On January 14 we show how to build a monthly report in ten minutes. It is free, and you can ask questions. Shall we save you a seat?',
  },
  {
    id: 'notes',
    title: 'Write the release notes',
    place: 'you',
    agent: 'Writer',
    reason: 'failed',
    log: 'The document is locked: Maria Sokolova is editing it',
    steps: ['Read 46 closed tasks', 'Wrote a draft'],
    time: '9 min',
    cost: 0.38,
  },
  {
    id: 'pricing',
    title: 'Compare competitor pricing',
    place: 'working',
    agent: 'Researcher',
    log: 'Reading the pricing page of the fourth company',
    steps: ['Chose five companies', 'Read three pricing pages'],
    progress: { value: 3, max: 5 },
    time: '12 min',
    cost: 0.47,
  },
  {
    id: 'churn',
    title: 'Find out why customers leave',
    place: 'working',
    agent: 'Analyst',
    log: 'Sorting 320 answers by topic',
    steps: ['Collected 320 answers from the exit survey'],
    progress: { value: 1, max: 4 },
    time: '4 min',
    cost: 0.16,
  },
  {
    id: 'december',
    title: 'Summarize December spending',
    place: 'done',
    agent: 'Analyst',
    log: 'Spending is down 8% from November. Travel fell the most',
    steps: ['Read 412 payments', 'Sorted them into 9 categories', 'Compared them with November'],
    time: '7 min',
    cost: 0.29,
  },
  {
    id: 'inbox',
    title: 'Sort the support inbox',
    place: 'done',
    agent: 'Mail assistant',
    log: '63 letters sorted, 5 urgent ones are on top',
    steps: ['Read 63 letters', 'Marked 5 as urgent'],
    time: '11 min',
    cost: 0.33,
  },
  {
    id: 'venues',
    title: 'Find a place for the team meeting',
    place: 'done',
    agent: 'Researcher',
    log: 'Three places for 24 people, all free on January 21',
    steps: ['Checked 17 places', 'Asked 6 of them for dates'],
    time: '26 min',
    cost: 0.72,
  },
];

/** The board needs room for its three columns next to the sidebar. With less the same tasks are lists, one under another. */
const boardFits = '(min-width: 1184px)';
const useBoard = () =>
  useSyncExternalStore(
    (onChange) => {
      const media = matchMedia(boardFits);
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    },
    () => matchMedia(boardFits).matches,
    () => true,
  );

/** What a task becomes when the person moves it: a column is a wish, not only a place. */
const moved = (task: Task, place: Place): Task => ({
  ...task,
  place,
  reason: place === 'you' ? 'paused' : undefined,
  log: {
    you: 'Waits until you let it go on',
    working: task.place === 'done' ? 'Doing it once more' : 'Going on where it stopped',
    done: 'Closed by you',
  }[place],
});

const spent = (task: Task) => `${task.time} · ${usd(task.cost, true)}`;

/** What agents did and where they are stuck. What needs the person comes first, and every stuck task says what to do. */
export function AgentTasks({ tasks: initial = start }: { tasks?: Task[] }) {
  const [tasks, setTasks] = useState(initial);
  // A copy: the details don’t change under the person’s eyes while they close. `n` starts each opening with a clean answer.
  const [chosen, setChosen] = useState<{ task: Task; n: number }>();
  const [isOpen, setOpen] = useState(false);
  const [isAdding, setAdding] = useState(false);
  const [hasRecap, setRecap] = useState(true);
  const isBoard = useBoard();
  const list = useRef<HTMLDivElement>(null);
  const follow = useRef<string>(undefined);
  const columns: KanbanColumnData<Task>[] = places.map((p) => ({
    ...p,
    cards: tasks
      .filter((t) => t.place === p.id)
      .map((t) => (t.reason ? { ...t, label: reasons[t.reason].label, labelColor: reasons[t.reason].color } : t)),
  }));
  const waiting = columns[0].cards.length;

  // The button that opened the details is gone when the task has moved, so the focus goes to the next one in
  // the same column: the person can answer one agent after another. The last task takes the focus along.
  useEffect(() => {
    const id = follow.current;
    if (isOpen || !id) return;
    follow.current = undefined;
    const timer = setInterval(() => {
      if (document.querySelector('[role=dialog]')) return;
      clearInterval(timer);
      list.current?.querySelector<HTMLElement>(`[role=row][data-key="${id}"]`)?.focus();
    }, 50);
    return () => clearInterval(timer);
  }, [isOpen]);

  const open = (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    setChosen((last) => ({ task, n: (last?.n ?? 0) + 1 }));
    setOpen(true);
  };
  /** Puts a task at the top of its new column and says so. */
  const change = (next: Task, message: string) => {
    const before = tasks.find((t) => t.id === next.id);
    const column = tasks.filter((t) => t.place === before?.place);
    const index = column.findIndex((t) => t.id === next.id);
    setTasks((all) => [next, ...all.filter((t) => t.id !== next.id)]);
    follow.current = (column[index + 1] ?? column[index - 1] ?? next).id;
    setOpen(false);
    toast.success(message, {
      description: next.title,
      action: { label: 'Undo', onPress: () => before && restore([before]) },
    });
  };
  const restore = (old: Task[]) => setTasks((all) => all.map((t) => old.find((o) => o.id === t.id) ?? t));

  const onColumnsChange = (next: KanbanColumnData<Task>[]) => {
    const old: Task[] = [];
    setTasks(
      next.flatMap((column) =>
        column.cards.map(({ label: _, labelColor: __, ...task }) => {
          if (task.place === column.id) return task;
          old.push(task);
          return moved(task, column.id as Place);
        }),
      ),
    );
    if (!old.length) return;
    const title = next.find((column) => column.cards.some((c) => c.id === old[0].id))?.title;
    toast(`Moved to “${title}”`, {
      description: old[0].title,
      action: { label: 'Undo', onPress: () => restore(old) },
    });
  };

  return (
    <AgentsFrame waiting={waiting}>
      <div className="mx-auto flex max-w-872 flex-col gap-24">
        <PageHeader
          title="Tasks"
          description="What your agents are doing"
          actions={
            <Button onPress={() => setAdding(true)}>
              <Plus />
              New task
            </Button>
          }
        />
        {hasRecap && <Recap tasks={initial} waiting={waiting} onClose={() => setRecap(false)} />}
        <div ref={list}>
          {isBoard ? (
            <Kanban
              aria-label="Tasks by state"
              columns={columns}
              onColumnsChange={onColumnsChange}
              renderEmptyState={(column) => places.find((p) => p.id === column.id)?.empty}
              renderCardContent={(task) => <TaskDetails task={task} onOpen={() => open(task.id)} />}
              // The cards, not the invisible edge of the board, line up with the title.
              className="-m-16"
            />
          ) : (
            <TaskLists columns={columns} onOpen={open} />
          )}
        </div>
      </div>
      {chosen && (
        <TaskDialog key={chosen.n} task={chosen.task} isOpen={isOpen} onOpenChange={setOpen} onChange={change} />
      )}
      <NewTask
        isOpen={isAdding}
        onOpenChange={setAdding}
        onAdd={(task) => {
          setTasks((all) => [task, ...all]);
          setAdding(false);
          toast.success(`${task.agent} has started`, { description: task.title });
        }}
      />
      <ToastRegion />
    </AgentsFrame>
  );
}

/** “While you were away” in one sentence. The events are a press away, so the tasks stay in sight. */
function Recap({ tasks, waiting, onClose }: { tasks: Task[]; waiting: number; onClose: () => void }) {
  const done = tasks.filter((t) => t.place === 'done').length;
  return (
    <Card variant="filled" aria-label="While you were away" className="relative flex-row! items-start gap-16 p-16">
      <Companion size={56} mood={waiting ? 'hopeful' : 'proud'} isPlayful={false} className="shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-8">
        <div className="flex flex-col gap-4 pe-32">
          <h2 className="m-0 text-p1 font-medium text-primary">While you were away</h2>
          <p className="m-0 text-p2 text-secondary">
            Agents finished {done} {done === 1 ? 'task' : 'tasks'} in 3 hours and spent{' '}
            {usd(tasks.reduce((sum, t) => sum + t.cost, 0))}.{' '}
            {waiting ? `${waiting} more can’t go on without you.` : 'Nothing waits for you.'}
          </p>
        </div>
        <Disclosure size="sm" className="-ms-8">
          <Disclosure.Trigger level={3}>What happened</Disclosure.Trigger>
          <Disclosure.Panel>
            <ActivityFeed size="sm">
              {events.map(({ agent, action, time, icon, color }) => (
                <ActivityFeedItem
                  key={time}
                  actor={agent}
                  action={action}
                  time={time}
                  avatar={<Avatar size={32} {...agents[agent]} />}
                  icon={icon}
                  color={color}
                />
              ))}
            </ActivityFeed>
          </Disclosure.Panel>
        </Disclosure>
      </div>
      <CloseButton aria-label="Hide the summary" onPress={onClose} className="absolute end-12 top-12" />
    </Card>
  );
}

const events = [
  {
    agent: 'Analyst',
    action: 'asked about duplicate contacts',
    time: '10:52 AM',
    icon: <ChatCircle />,
    color: 'warning',
  },
  {
    agent: 'Writer',
    action: 'could not open the release notes',
    time: '10:31 AM',
    icon: <WarningCircle />,
    color: 'danger',
  },
  { agent: 'Mail assistant', action: 'sorted 63 letters', time: '9:47 AM', icon: <Check />, color: 'success' },
  {
    agent: 'Researcher',
    action: 'found three places for the meeting',
    time: '9:05 AM',
    icon: <Check />,
    color: 'success',
  },
  { agent: 'Analyst', action: 'finished the December summary', time: '8:20 AM', icon: <Check />, color: 'success' },
] as const;

/** The part of a card under its title. Only a task that waits has a filled button, so the eye finds it first. */
function TaskDetails({ task, onOpen }: { task: Task; onOpen: () => void }) {
  const reason = task.reason && reasons[task.reason];
  return (
    <>
      <span className="text-p3 text-secondary">{task.log}</span>
      <span className="text-p3 text-tertiary tabular-nums">
        {task.agent} · {spent(task)}
      </span>
      <Button
        size="sm"
        variant={reason ? 'secondary' : 'ghost'}
        aria-label={`${reason ? reason.action : 'Details'}: ${task.title}`}
        className={reason ? 'self-start' : '-my-4 -ms-12 self-start'}
        onPress={onOpen}
      >
        {reason?.icon}
        {reason ? reason.action : 'Details'}
      </Button>
    </>
  );
}

/** A phone: a list for each state. The whole row opens the task, and the answer is given there. */
function TaskLists({ columns, onOpen }: { columns: KanbanColumnData<Task>[]; onOpen: (id: string) => void }) {
  return (
    <div className="flex flex-col gap-24">
      {columns.map((column) => (
        <section key={column.id} aria-label={column.title} className="flex flex-col gap-8">
          <SectionHeader
            title={
              <>
                {column.title} <span className="font-normal text-secondary">{column.cards.length}</span>
              </>
            }
          />
          {column.cards.length ? (
            <ListView aria-label={column.title} selectionMode="none" onAction={(key) => onOpen(String(key))}>
              {column.cards.map((task) => (
                <ListView.Item key={task.id} id={task.id} textValue={task.title}>
                  <ListView.Icon>{rowIcon(task)}</ListView.Icon>
                  <ListView.Title>{task.title}</ListView.Title>
                  <ListView.Description>{task.label ? `${task.label} · ${task.log}` : task.log}</ListView.Description>
                </ListView.Item>
              ))}
            </ListView>
          ) : (
            <EmptyState
              size="sm"
              surface="outline"
              titleLevel={3}
              variant={column.id === 'you' ? 'success' : 'no-data'}
              title={places.find((p) => p.id === column.id)?.empty}
            />
          )}
        </section>
      ))}
    </div>
  );
}

const rowIcon = ({ place, reason }: Task) => {
  if (reason === 'failed') return <WarningCircle className="text-status-danger" />;
  if (reason === 'paused') return <Pause />;
  if (reason) return <Hand className="text-status-warning" />;
  if (place === 'done') return <CheckCircle className="text-status-success" />;
  return <CircleNotch className="animate-spin motion-reduce:animate-none" />;
};

const statusOf = ({ place, reason }: Task): AgentCardStatus => {
  if (reason === 'failed') return 'error';
  if (reason === 'paused') return 'paused';
  if (reason) return 'waiting';
  return place === 'done' ? 'complete' : 'running';
};

const ownAnswer = 'own';

/** One task: who does it, what is done and, when it waits, the answer. */
function TaskDialog({
  task,
  isOpen,
  onOpenChange,
  onChange,
}: {
  task: Task;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onChange: (task: Task, message: string) => void;
}) {
  const [answer, setAnswer] = useState('');
  const [own, setOwn] = useState('');
  const { agent, reason } = task;
  const said = answer === ownAnswer ? own.trim() : answer;
  const goOn = (log: string, message = `${agent} goes on`) =>
    onChange({ ...task, place: 'working', reason: undefined, log }, message);

  const footer = {
    question: (
      <Button isDisabled={!said} onPress={() => goOn(`Your answer: ${said}`)}>
        Send the answer
      </Button>
    ),
    approval: (
      <>
        <Button
          variant="secondary"
          onPress={() =>
            onChange(
              { ...task, place: 'done', reason: undefined, log: 'Not sent, as you asked' },
              'The email won’t be sent',
            )
          }
        >
          Don’t send
        </Button>
        <Button onPress={() => goOn('Sending the email to 214 customers')}>Approve and send</Button>
      </>
    ),
    failed: <Button onPress={() => goOn('Opening the document again')}>Try again</Button>,
    paused: <Button onPress={() => goOn('Going on where it stopped')}>Continue</Button>,
    working: (
      <Button variant="secondary" onPress={() => onChange(moved(task, 'you'), `${agent} is paused`)}>
        Pause
      </Button>
    ),
    done: (
      <Button variant="secondary" onPress={() => goOn('Doing it once more')}>
        Do it again
      </Button>
    ),
  }[reason ?? (task.place === 'done' ? 'done' : 'working')];

  return (
    <ResponsiveDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      desktop="drawer"
      size="md"
      title={task.title}
      footer={footer}
    >
      <div className="flex flex-col gap-24">
        <AgentCard
          name={agent}
          avatar={<Avatar {...agents[agent]} />}
          status={statusOf(task)}
          step={task.log}
          duration={task.time}
          cost={usd(task.cost, true)}
          defaultOpen
        >
          {task.steps.map((step) => (
            <AgentCardStep key={step}>{step}</AgentCardStep>
          ))}
          {task.place === 'working' && <AgentCardStep status="running">{task.log}</AgentCardStep>}
        </AgentCard>
        {reason === 'question' && (
          <div className="flex flex-col gap-12">
            <RadioButtonGroup label="Your answer" value={answer} onChange={setAnswer}>
              {task.options?.map(({ title, description }) => (
                <RadioButton key={title} value={title} description={description}>
                  {title}
                </RadioButton>
              ))}
              <RadioButton value={ownAnswer}>Something else</RadioButton>
            </RadioButtonGroup>
            {answer === ownAnswer && (
              <TextArea autoFocus aria-label="Your own answer" size="sm" value={own} onChange={setOwn} />
            )}
          </div>
        )}
        {reason === 'approval' && (
          <section aria-label="The email" className="flex flex-col gap-8">
            <h3 className="m-0 text-p2 font-medium">The email</h3>
            <blockquote className="m-0 rounded-16 bg-secondary p-16 text-p2">{task.draft}</blockquote>
          </section>
        )}
      </div>
    </ResponsiveDialog>
  );
}

function NewTask({
  isOpen,
  onOpenChange,
  onAdd,
}: {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onAdd: (task: Task) => void;
}) {
  const [text, setText] = useState('');
  const [agent, setAgent] = useState<Agent>('Researcher');
  const title = text.trim();
  return (
    <ResponsiveDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      size="sm"
      title="New task"
      footer={
        <>
          <Button variant="secondary" slot="close">
            Cancel
          </Button>
          <Button
            isDisabled={!title}
            onPress={() => {
              const id = `task-${Date.now()}`;
              onAdd({
                id,
                title,
                agent,
                place: 'working',
                log: 'Reading the task',
                steps: [],
                time: 'Just now',
                cost: 0,
              });
              setText('');
            }}
          >
            Start
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-16">
        <TextArea
          autoFocus
          label="What should be done?"
          placeholder="Find three hotels near the office"
          value={text}
          onChange={setText}
        />
        <Select label="Who does it" value={agent} onChange={(key) => setAgent(key as Agent)}>
          {Object.keys(agents).map((name) => (
            <ListBoxItem key={name} id={name}>
              {name}
            </ListBoxItem>
          ))}
        </Select>
      </div>
    </ResponsiveDialog>
  );
}
