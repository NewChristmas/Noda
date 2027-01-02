import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Pause, Play, Warning } from 'lucevias';
import { ActivityFeed, ActivityFeedItem, type ActivityFeedItemProps } from '../../components/ActivityFeed/ActivityFeed';
import { ActivityFeedUndo } from '../../components/ActivityFeed/ActivityFeedUndo';
import { Alert } from '../../components/Alert/Alert';
import { Avatar, AvatarGroup } from '../../components/Avatar/Avatar';
import { Badge } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { ChatAttachment } from '../../components/ChatAttachment/ChatAttachment';
import { ChatConversation } from '../../components/ChatConversation/ChatConversation';
import { ChatMessage } from '../../components/ChatMessage/ChatMessage';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { Plan, PlanStep } from '../../components/Plan/Plan';
import { PromptInput } from '../../components/PromptInput/PromptInput';
import { RadioButton, RadioButtonGroup } from '../../components/RadioButton/RadioButton';
import { ResponsiveDialog } from '../../components/ResponsiveDialog/ResponsiveDialog';
import { Scroll } from '../../components/Scroll/Scroll';
import { SectionHeader } from '../../components/SectionHeader/SectionHeader';
import { Table } from '../../components/Table/Table';
import { Tab, TabList, TabPanel, Tabs } from '../../components/Tabs/Tabs';
import { afterDialog, agents, AgentsFrame, usd, type Agent } from './parts';

interface Change {
  id: string;
  agent: Agent;
  action: ReactNode;
  time: string;
  changes?: ActivityFeedItemProps['changes'];
  /** The file it was made in. */
  file?: string;
  /** What exactly it sets. Two changes that hold and set the same thing are a conflict. */
  sets?: string;
  /** The value it sets and why, for the choice between two of them. */
  value?: string;
  reason?: string;
  /** The change it was built on: it can’t stay without that one. */
  basedOn?: string;
  /** What is lost with it, in the words of the person. */
  result?: string;
  /** Why it can’t be undone. */
  blocked?: string;
}

/** One of the two values of a conflict, with what is undone when it stays. */
type Option = Change & { lost: string };

/** The newest one first. */
const changes: Change[] = [
  {
    id: 'team-27',
    agent: 'Researcher',
    action: (
      <>
        changed the price of the <strong>Team</strong> plan
      </>
    ),
    time: '10:38 AM',
    changes: [{ before: usd(24, true), after: usd(27, true) }],
    file: 'Price list.xlsx',
    sets: 'Team plan',
    value: usd(27, true),
    reason: 'The middle price of five competitors.',
    result: 'The price of the Team plan',
  },
  {
    id: 'page',
    agent: 'Writer',
    action: (
      <>
        updated the <strong>Pricing page</strong>
      </>
    ),
    time: '10:36 AM',
    changes: [{ label: 'Team plan', before: usd(24, true), after: usd(29, true) }],
    file: 'Pricing page',
    basedOn: 'team-29',
    result: 'The new price on the Pricing page',
  },
  {
    id: 'team-29',
    agent: 'Analyst',
    action: (
      <>
        set the price of the <strong>Team</strong> plan
      </>
    ),
    time: '10:31 AM',
    changes: [{ before: usd(24, true), after: usd(29, true) }],
    file: 'Price list.xlsx',
    sets: 'Team plan',
    value: usd(29, true),
    reason: 'Covers the higher cost of hosting.',
    result: 'The price of the Team plan',
  },
  {
    id: 'starter',
    agent: 'Analyst',
    action: (
      <>
        set the price of the <strong>Starter</strong> plan
      </>
    ),
    time: '10:30 AM',
    changes: [{ before: usd(9, true), after: usd(10, true) }],
    file: 'Price list.xlsx',
    sets: 'Starter plan',
  },
  {
    id: 'competitors',
    agent: 'Researcher',
    action: (
      <>
        created <strong>Competitor prices.xlsx</strong>
      </>
    ),
    time: '10:24 AM',
    file: 'Competitor prices.xlsx',
  },
  {
    id: 'email',
    agent: 'Researcher',
    action: (
      <>
        asked <strong>Maria Sokolova</strong> about the cost of hosting
      </>
    ),
    time: '10:15 AM',
    blocked: 'The email has been delivered, it can’t be taken back',
  },
];

/** `working` is the agent that has the file open right now. */
const files: { name: string; working?: Agent }[] = [
  { name: 'Price list.xlsx' },
  { name: 'Pricing page' },
  { name: 'Letter to customers', working: 'Writer' },
  { name: 'Competitor prices.xlsx' },
];

interface Step {
  title: string;
  agent: Agent;
  /** The step is done as long as this change holds. */
  change?: string;
  isRunning?: boolean;
}

const plan: Step[] = [
  { title: 'Collect competitor prices', agent: 'Researcher', change: 'competitors' },
  { title: 'Set the new prices', agent: 'Analyst', change: 'starter' },
  { title: 'Update the Pricing page', agent: 'Writer', change: 'page' },
  { title: 'Write to customers', agent: 'Writer', isRunning: true },
  { title: 'Check that all prices match', agent: 'Analyst' },
];

interface Message {
  from: Agent | 'you' | 'screen';
  /** Another agent. Without it the message is for the person. */
  to?: Agent;
  text: string;
  time?: string;
  file?: { name: string; size: string };
}

const talk: Message[] = [
  {
    from: 'you',
    text: 'Raise our prices from February. Look at what competitors charge, then write to our customers.',
    time: '10:12 AM',
  },
  {
    from: 'Analyst',
    text: 'The plan has five steps. Researcher collects the prices of competitors, I set ours, and Writer updates the page and writes the letter.',
    time: '10:13 AM',
  },
  {
    from: 'Researcher',
    to: 'Analyst',
    text: 'I compared 14 plans of five competitors. A plan for a team costs $27.00 in the middle.',
    time: '10:24 AM',
    file: { name: 'Competitor prices.xlsx', size: 'XLSX · 18 KB' },
  },
  {
    from: 'Analyst',
    to: 'Writer',
    text: 'The Team plan costs $29.00 from February. Please update the Pricing page, then write to customers.',
    time: '10:31 AM',
  },
  {
    from: 'Writer',
    to: 'Analyst',
    text: 'The Pricing page is ready. I am writing the letter now.',
    time: '10:36 AM',
  },
  {
    from: 'Researcher',
    to: 'Analyst',
    text: '$29.00 is more than most competitors charge. I put $27.00 in the price list.',
    time: '10:38 AM',
  },
];

/** The chat and the work side by side need this much next to the sidebar. With less they are tabs. */
const columnsFit = '(min-width: 1184px)';
const useColumns = () =>
  useSyncExternalStore(
    (onChange) => {
      const media = matchMedia(columnsFit);
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    },
    () => matchMedia(columnsFit).matches,
    () => true,
  );

/** One run of several agents: what they say to each other, what they have changed, and a field to step in. */
export function AgentRun({
  stepTime = 4000,
}: {
  /** How long the current step takes, in ms. Notes wait for its end. */
  stepTime?: number;
}) {
  const [isPaused, setPaused] = useState(false);
  const [messages, setMessages] = useState(talk);
  const [steps, setSteps] = useState(plan);
  const [notes, setNotes] = useState<{ id: number; text: string }[]>([]);
  const [draft, setDraft] = useState('');
  /** Undone change → the change it was undone with, so “Redo” brings back the same set. */
  const [undone, setUndone] = useState<Record<string, string>>({});
  // A copy: the dialog keeps its text while it closes, though the conflict is gone by then. `n` starts each choice clean.
  const [choice, setChoice] = useState<{ n: number; options: Option[] }>({ n: 0, options: [] });
  const [isChoosing, setChoosing] = useState(false);
  const title = useRef<HTMLSpanElement>(null);
  const composer = useRef<HTMLDivElement>(null);
  const lastId = useRef(0);
  const hasColumns = useColumns();

  const holds = (id: string) => !(id in undone);
  const builtOn = (id: string) => changes.filter((c) => c.basedOn === id && holds(c.id));
  const undo = (id: string) =>
    setUndone((all) => ({ ...all, [id]: id, ...Object.fromEntries(builtOn(id).map((c) => [c.id, id])) }));
  const redo = (id: string) =>
    setUndone((all) => Object.fromEntries(Object.entries(all).filter(([, by]) => by !== id)));
  const rivals = (change: Change) =>
    changes.filter(
      (c) => change.sets && c.id !== change.id && c.sets === change.sets && holds(c.id) && holds(change.id),
    );
  const conflict = changes.filter((c) => rivals(c).length > 0);

  // The agents read one note at a time, at the end of a step.
  useEffect(() => {
    const note = notes[0];
    if (!note || isPaused) return;
    const timer = setTimeout(() => {
      setNotes((all) => all.filter((n) => n.id !== note.id));
      setMessages((all) => [
        ...all,
        { from: 'you', text: note.text, time: 'Just now' },
        { from: 'Analyst', text: 'Got it. I added this to the plan.', time: 'Just now' },
      ]);
      setSteps((all) => [...all, { title: note.text, agent: 'Analyst' }]);
    }, stepTime);
    return () => clearTimeout(timer);
  }, [notes, isPaused, stepTime]);

  // The button that opened the choice goes with the conflict, so the focus goes to the top of the page.
  const wasChosen = useRef(false);
  useEffect(() => {
    if (isChoosing || !wasChosen.current) return;
    wasChosen.current = false;
    return afterDialog(() => title.current?.focus());
  }, [isChoosing]);

  const choose = () => {
    const options = conflict.map((c) => {
      const lost = rivals(c).flatMap((rival) => builtOn(rival.id));
      return { ...c, lost: lost.map(({ result }) => result).join(', ') };
    });
    setChoice(({ n }) => ({ n: n + 1, options }));
    setChoosing(true);
  };
  const keep = (kept: Change) => {
    const lost = rivals(kept);
    const redone = lost.flatMap((c) => builtOn(c.id));
    for (const { id } of lost) undo(id);
    setMessages((all) => [
      ...all,
      { from: 'screen', text: `You kept ${kept.value} for the ${kept.sets}` },
      ...redone.map(
        ({ agent, file }): Message => ({
          from: agent,
          text: `I will change the ${file} to ${kept.value} after the letter.`,
          time: 'Just now',
        }),
      ),
    ]);
    wasChosen.current = true;
    setChoosing(false);
  };
  const focusField = () => composer.current?.querySelector('textarea')?.focus();
  const removeNote = (id: number) => {
    setNotes((all) => all.filter((n) => n.id !== id));
    focusField();
  };

  const chat = (
    <ChatConversation
      aria-label="What the agents say"
      className="h-full"
      composer={
        <div ref={composer} className="flex flex-col gap-8">
          {notes.length > 0 && (
            <PromptInput.Queue>
              {notes.map(({ id, text }, i) => (
                <PromptInput.Queue.Item
                  key={id}
                  onEdit={() => {
                    setDraft((now) => [text, now].filter(Boolean).join('\n'));
                    removeNote(id);
                  }}
                  onRemove={() => removeNote(id)}
                  onMove={(by) =>
                    setNotes((all) => {
                      const next = all.filter((n) => n.id !== id);
                      next.splice(i + by, 0, all[i]);
                      return next;
                    })
                  }
                >
                  {text}
                </PromptInput.Queue.Item>
              ))}
            </PromptInput.Queue>
          )}
          <PromptInput
            layout="compact"
            aria-label="Note for the agents"
            placeholder="Add a note for the agents"
            value={draft}
            onChange={setDraft}
            onSubmit={(text) => {
              lastId.current += 1;
              setNotes((all) => [...all, { id: lastId.current, text: text.trim() }]);
              setDraft('');
            }}
          >
            <PromptInput.Footer>
              {isPaused ? 'Agents read notes when the run goes on' : 'Agents read notes after the current step'}
            </PromptInput.Footer>
          </PromptInput>
        </div>
      }
    >
      {messages.map((message, i) => (
        <Turn key={i} {...message} />
      ))}
    </ChatConversation>
  );

  const planned = (
    <Plan title="Plan" status={isPaused ? undefined : 'running'} defaultOpen>
      {steps.map(({ title, agent, change, isRunning }, i) => (
        <PlanStep
          key={i}
          status={change && holds(change) ? 'complete' : isRunning && !isPaused ? 'running' : 'pending'}
        >
          {title} · {agent}
        </PlanStep>
      ))}
    </Plan>
  );

  const fileTable = (
    <Table aria-label="Files" header="compact" selectionMode="none">
      <Table.Header>
        <Table.Column isRowHeader>File</Table.Column>
        <Table.Column>Agents</Table.Column>
        <Table.Column align="end">State</Table.Column>
      </Table.Header>
      <Table.Body>
        {files.map(({ name, working }) => {
          const made = changes.filter((c) => c.file === name && holds(c.id));
          const who = [...new Set([...made.map((c) => c.agent), ...(working ? [working] : [])])];
          return (
            <Table.Row key={name} id={name}>
              <Table.Cell>{name}</Table.Cell>
              <Table.Cell>
                {who.length > 0 && (
                  <AvatarGroup size={24} aria-label={who.join(', ')}>
                    {who.map((agent) => (
                      <Avatar key={agent} {...agents[agent]} />
                    ))}
                  </AvatarGroup>
                )}
              </Table.Cell>
              <Table.Cell align="end">
                {conflict.some((c) => c.file === name) ? (
                  <Badge size="sm" color="warning">
                    Conflict
                  </Badge>
                ) : working ? (
                  <Badge size="sm" color={isPaused ? 'default' : 'info'}>
                    {isPaused ? 'Paused' : 'In progress'}
                  </Badge>
                ) : (
                  <Badge size="sm">{made.length ? 'Changed' : 'Not changed'}</Badge>
                )}
              </Table.Cell>
            </Table.Row>
          );
        })}
      </Table.Body>
    </Table>
  );

  const log = (
    <ActivityFeed variant="connected" size="sm" aria-label="Changes" className="-mx-8">
      {changes.map((change) => {
        const { id, agent, action, time, basedOn, blocked } = change;
        const [rival] = rivals(change);
        return (
          <ActivityFeedItem
            key={id}
            avatar={<Avatar size={32} {...agents[agent]} />}
            icon={rival && <Warning weight="fill" />}
            color="warning"
            actor={agent}
            action={action}
            time={time}
            changes={change.changes}
            description={rival && `${rival.agent} set ${rival.value}`}
            isUndone={!holds(id)}
          >
            <ActivityFeedUndo
              blocked={blocked}
              onUndo={() => undo(id)}
              onRedo={basedOn && !holds(basedOn) ? undefined : () => redo(id)}
              alsoUndone={builtOn(id).map((c) => c.result)}
            />
          </ActivityFeedItem>
        );
      })}
    </ActivityFeed>
  );

  return (
    <AgentsFrame waiting={conflict.length ? 1 : 0}>
      {/* As tall as the window, so the chat scrolls and the field stays in sight. In a low window the page scrolls. */}
      <div className="mx-auto flex h-[calc(100dvh-48px)] min-h-600 max-w-1200 flex-col gap-16 max-md:h-[calc(100dvh-32px-var(--bottom-nav-height,0px))]">
        <PageHeader
          onBack={() => {}}
          backLabel="Back to tasks"
          title={
            <span ref={title} tabIndex={-1} className="rounded-4 outline-none focus-visible:focus-ring">
              Raise prices from February
            </span>
          }
          description={
            <span className="flex flex-wrap items-center gap-8">
              <Badge color={isPaused ? 'default' : 'info'}>{isPaused ? 'Paused' : 'Running'}</Badge>
              <span>26 min · {usd(1.12, true)}</span>
            </span>
          }
          actions={
            <Button variant="secondary" onPress={() => setPaused(!isPaused)}>
              {isPaused ? <Play /> : <Pause />}
              {isPaused ? 'Continue' : 'Pause'}
            </Button>
          }
        />
        {conflict.length > 0 && (
          <Alert
            color="warning"
            size={hasColumns ? 'sm' : 'md'}
            role="status"
            title={`Two prices for the ${conflict[0].sets}`}
            description={conflict.map((c) => `${c.agent} set ${c.value}`).join(', ')}
            endContent={
              <Button size="sm" onPress={choose}>
                Choose a price
              </Button>
            }
          />
        )}
        {hasColumns ? (
          <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_400px] gap-24">
            {chat}
            {/* The 4 px at the edges keep focus rings and the press zone of the plan from being cut. The scroll bar stands in the
                margin of the page. */}
            <Scroll aria-label="Plan, files and changes" className="-ms-4 -me-10 min-h-0">
              <div className="flex flex-col gap-24 py-4 ps-4">
                {planned}
                <section aria-label="Files" className="flex flex-col gap-8">
                  <SectionHeader title="Files" />
                  {fileTable}
                </section>
                <section aria-label="Changes" className="flex flex-col gap-8">
                  <SectionHeader title="Changes" />
                  {log}
                </section>
              </div>
            </Scroll>
          </div>
        ) : (
          <Tabs className="flex min-h-0 flex-1 flex-col" variant="segmented" size="sm">
            <TabList aria-label="Parts of the run">
              <Tab id="chat" title="Chat" />
              <Tab id="plan" title="Plan" />
              <Tab id="files" title="Files" />
              <Tab id="changes" title="Changes" />
            </TabList>
            <TabPanel id="chat" className="min-h-0 flex-1">
              {chat}
            </TabPanel>
            {Object.entries({ plan: planned, files: fileTable, changes: log }).map(([id, part]) => (
              <TabPanel key={id} id={id} className="min-h-0 flex-1">
                <Scroll className="-ms-4 -me-10 h-full">
                  <div className="py-4 ps-4">{part}</div>
                </Scroll>
              </TabPanel>
            ))}
          </Tabs>
        )}
      </div>
      <PriceChoice
        key={choice.n}
        options={choice.options}
        isOpen={isChoosing}
        onOpenChange={setChoosing}
        onKeep={keep}
      />
    </AgentsFrame>
  );
}

/** One message. Agents talk to each other too, so each says who it is for. */
function Turn({ from, to, text, time, file }: Message) {
  if (from === 'you') return <ChatMessage.User timestamp={time}>{text}</ChatMessage.User>;
  if (from === 'screen') return <ChatMessage.System>{text}</ChatMessage.System>;
  return (
    <ChatMessage
      label={to ? `${from} to ${to}` : from}
      avatar={<Avatar aria-hidden size={32} {...agents[from]} />}
      timestamp={time}
    >
      <p className="m-0 mb-4 font-medium">
        {from} {to && <span className="font-normal text-secondary">to {to}</span>}
      </p>
      <p className="m-0">{text}</p>
      {file && <ChatAttachment mediaType="document" {...file} className="mt-8" />}
    </ChatMessage>
  );
}

/** Two agents set the same value. Each answer says why and what goes with the other one. */
function PriceChoice({
  options,
  isOpen,
  onOpenChange,
  onKeep,
}: {
  options: Option[];
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onKeep: (change: Change) => void;
}) {
  const [chosen, setChosen] = useState('');
  const change = options.find((c) => c.id === chosen);
  return (
    <ResponsiveDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title="Which price stays?"
      description={`${options[0]?.file}, ${options[0]?.sets}. It costs ${usd(24, true)} now.`}
      footer={
        <>
          <Button variant="secondary" slot="close">
            Cancel
          </Button>
          <Button isDisabled={!change} onPress={() => change && onKeep(change)}>
            Keep this price
          </Button>
        </>
      }
    >
      <RadioButtonGroup aria-label="Price" value={chosen} onChange={setChosen}>
        {options.map(({ id, agent, value, reason, lost }) => (
          <RadioButton
            key={id}
            value={id}
            description={`${reason}${lost ? ` Will be undone: ${lost[0].toLowerCase()}${lost.slice(1)}.` : ''}`}
          >
            {value} · {agent}
          </RadioButton>
        ))}
      </RadioButtonGroup>
    </ResponsiveDialog>
  );
}
