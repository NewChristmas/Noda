import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { Button as AriaButton, Disclosure, DisclosurePanel } from 'react-aria-components';
import { CaretDown, Check, CheckCircle, Circle, CircleNotch, Hand, Pause, Robot, WarningCircle } from 'lucevias';
import type { MessageKey } from '../../locales/types';
import { cx } from '../../utils/cx';
import { SPRING } from '../../utils/spring';
import { Avatar } from '../Avatar/Avatar';
import { Badge, type BadgeColor } from '../Badge/Badge';
import { Card } from '../Card/Card';
import { useCompact } from '../Context/Context';
import { useMessages } from '../LocaleProvider/useMessages';
import { Progress } from '../Progress/Progress';
import type { TraceStatus } from '../Trace/Trace';
import '../TextShimmer/TextShimmer.css';

/** `idle`: no work yet. `waiting`: a person has to answer before the agent goes on. */
export type AgentCardStatus = 'idle' | 'running' | 'waiting' | 'paused' | 'complete' | 'error';

const spinning = <CircleNotch className="animate-spin motion-reduce:animate-none" />;

type StatusMessage = Extract<MessageKey, `agentCard.${string}`>;

const statuses: Record<AgentCardStatus, { color: BadgeColor; icon?: ReactNode; label: StatusMessage }> = {
  idle: { color: 'default', label: 'agentCard.idle' },
  running: { color: 'info', icon: spinning, label: 'agentCard.running' },
  waiting: { color: 'warning', icon: <Hand />, label: 'agentCard.waiting' },
  paused: { color: 'default', icon: <Pause />, label: 'agentCard.paused' },
  complete: { color: 'success', icon: <Check />, label: 'agentCard.complete' },
  error: { color: 'danger', icon: <WarningCircle />, label: 'agentCard.error' },
};

export interface AgentCardProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** What the agent is called: “Researcher”. Also names the card and its status for screen readers. */
  name: string;
  /** The model it runs on, at the start of the last line of the header. */
  model?: ReactNode;
  /** An `Avatar` of 40 px. Default: a robot. Hidden from screen readers. */
  avatar?: ReactNode;
  status?: AgentCardStatus;
  /** Replaces the word in the badge: “Searching” in place of “Working”. */
  statusLabel?: ReactNode;
  /** One line on what happens now: the current step, or the outcome once the work is done. Shimmers while `running`. */
  step?: ReactNode;
  /** Time spent so far, for example “1:24”. The app formats it. */
  duration?: ReactNode;
  /** Money spent so far, for example “$0.42”. The app formats it. */
  cost?: ReactNode;
  /** What the agent asks a person, under the header. Seen in a closed card too. */
  request?: ReactNode;
  /** `Button size="sm"`s: the answers to `request`, or “Try again” after an error. Seen in a closed card too. */
  actions?: ReactNode;
  /** Tokens in the agent's context window. With `maxTokens`, shows how full it is in the open card. */
  usedTokens?: number;
  /** The size of the model's context window. */
  maxTokens?: number;
  /** Controlled open state. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Level of the heading with the name, so the page keeps its order. */
  titleLevel?: 2 | 3 | 4;
  /** `AgentCardStep`s. Without them and without tokens the card does not open. */
  children?: ReactNode;
}

const spring = 'transition-[height] duration-[400ms] ease-(--accordion-spring) motion-reduce:transition-none';

/** One agent at work: its status, what it does now, time and cost. Opens to its steps, and shows what it needs from a person. */
export function AgentCard({
  name,
  model,
  avatar,
  status = 'idle',
  statusLabel,
  step,
  duration,
  cost,
  request,
  actions,
  usedTokens,
  maxTokens,
  open,
  defaultOpen,
  onOpenChange,
  titleLevel = 3,
  className,
  children,
  ...props
}: AgentCardProps) {
  const t = useMessages();
  const compact = useCompact();
  const Title = `h${titleLevel}` as const;
  const { color, icon, label } = statuses[status];
  const hasContext = usedTokens !== undefined && maxTokens !== undefined && maxTokens > 0;
  const hasSteps = children != null && children !== false;
  const canOpen = hasSteps || hasContext;

  return (
    <Card aria-label={name} {...props} className={cx('w-full min-w-0', className)}>
      <Disclosure
        isExpanded={canOpen ? open : false}
        defaultExpanded={defaultOpen}
        onExpandedChange={onOpenChange}
        style={{ '--accordion-spring': SPRING } as CSSProperties}
        className="group/agent flex min-w-0 flex-col"
      >
        <div className="relative flex gap-12 p-16 transition-colors duration-(--duration-fast) ease-standard has-[[data-hovered]]:state-hover has-[[data-pressed]]:state-pressed motion-reduce:transition-none">
          <span aria-hidden className="flex shrink-0 self-start">
            {avatar ?? <Avatar icon={<Robot />} />}
          </span>
          <div className="flex min-h-40 min-w-0 flex-1 flex-col justify-center">
            {/* A long name takes the whole line, and the badge goes under it. */}
            <div className={cx('flex flex-wrap items-center gap-x-8', canOpen && 'pe-24')}>
              <Title className="m-0 max-w-full min-w-0 grow text-p2 font-medium wrap-break-word text-primary">
                {canOpen ? (
                  // The press zone covers the header, so the whole of it opens the card.
                  <AriaButton
                    slot="trigger"
                    className="max-w-full cursor-default text-start wrap-break-word outline-none after:absolute after:inset-0 after:rounded-(--shape-card-container) data-focus-visible:after:focus-ring-inset"
                  >
                    {name}
                  </AriaButton>
                ) : (
                  name
                )}
              </Title>
              {/* Says the name too: in a row of agents the announcement has to tell which one needs an answer. */}
              <span role="status" className="flex max-w-full min-w-0 items-center">
                <span className="sr-only">{name}: </span>
                <Badge key={status} size="sm" color={color} startContent={icon} className="enter-pop">
                  {statusLabel ?? t(label)}
                </Badge>
              </span>
              {canOpen && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-e-16 top-16 flex h-[1lh] items-center text-p2 text-icon-secondary"
                >
                  <CaretDown className="size-16 transition-[rotate] duration-(--duration-medium) ease-standard group-data-expanded/agent:rotate-180 motion-reduce:transition-none" />
                </span>
              )}
            </div>
            {step && (
              <p
                className={cx(
                  'm-0 text-p2 text-secondary',
                  // A closed card keeps to one line; the open one shows all of it.
                  canOpen
                    ? 'truncate group-data-expanded/agent:wrap-break-word group-data-expanded/agent:whitespace-normal'
                    : 'wrap-break-word',
                )}
              >
                {status === 'running' ? (
                  <span data-animated="true" data-tone="muted" className="noda-text-shimmer">
                    {step}
                  </span>
                ) : (
                  step
                )}
              </p>
            )}
            {(model || duration != null || cost != null) && (
              <div className="mt-4 flex flex-wrap justify-between gap-x-12 text-p3 text-secondary">
                {model && <span className="max-w-full min-w-0 truncate">{model}</span>}
                {(duration != null || cost != null) && (
                  <span className="flex gap-12 tabular-nums">
                    {duration != null && (
                      <span>
                        <span className="sr-only">{t('agentCard.duration')}: </span>
                        {duration}
                      </span>
                    )}
                    {cost != null && (
                      <span>
                        <span className="sr-only">{t('agentCard.cost')}: </span>
                        {cost}
                      </span>
                    )}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
        {(request || actions) && (
          <div className="flex flex-col gap-12 ps-68 pe-16 pb-16">
            {request && <div className="text-p2 wrap-break-word text-primary">{request}</div>}
            {actions && <div className="flex flex-wrap gap-8">{actions}</div>}
          </div>
        )}
        {canOpen && (
          <DisclosurePanel className={`h-(--disclosure-panel-height) min-w-0 overflow-hidden ${spring}`}>
            <div className="flex flex-col gap-16 border-t border-secondary px-16 py-16">
              {hasSteps && (
                <ol aria-label={t('agentCard.steps')} className="m-0 flex list-none flex-col gap-8 p-0">
                  {children}
                </ol>
              )}
              {hasContext && (
                <Progress
                  size="sm"
                  className="ps-52"
                  label={t('context.label')}
                  value={usedTokens}
                  maxValue={maxTokens}
                  showValueLabel
                  valueLabel={`${compact(usedTokens)} / ${compact(maxTokens)}`}
                />
              )}
            </div>
          </DisclosurePanel>
        )}
      </Disclosure>
    </Card>
  );
}

const stepStatuses: Record<TraceStatus, { icon: ReactNode; label: StatusMessage; text: string; tint: string }> = {
  complete: {
    icon: <CheckCircle />,
    label: 'agentCard.stepComplete',
    text: 'text-secondary',
    tint: 'text-icon-secondary',
  },
  running: { icon: spinning, label: 'agentCard.stepRunning', text: 'text-primary', tint: 'text-icon-accent' },
  pending: { icon: <Circle />, label: 'agentCard.stepPending', text: 'text-tertiary', tint: 'text-icon-tertiary' },
  error: {
    icon: <WarningCircle />,
    label: 'agentCard.stepError',
    text: 'text-status-danger',
    tint: 'text-status-danger',
  },
};

export interface AgentCardStepProps extends HTMLAttributes<HTMLLIElement> {
  /** `complete` is the default. The icon and the word for screen readers follow it. */
  status?: TraceStatus;
  /** Replaces the status icon, for example with the tool the step used. */
  icon?: ReactNode;
  /** How long it took: “12s”. */
  duration?: ReactNode;
  /** What was done, in the tense of the status: “Read 12 sources”, “Reading 12 sources”. */
  children: ReactNode;
}

/** One step of the agent's work, in an open `AgentCard`. */
export function AgentCardStep({
  status = 'complete',
  icon,
  duration,
  className,
  children,
  ...props
}: AgentCardStepProps) {
  const t = useMessages();
  const s = stepStatuses[status];
  return (
    <li {...props} className={cx('flex gap-12 text-p2', s.text, className)}>
      {/* As wide as the avatar above, so the text stands under the name. */}
      <span
        aria-hidden
        className={cx('flex h-[1lh] w-40 shrink-0 items-center justify-center [&_svg]:size-16', s.tint)}
      >
        {icon ?? s.icon}
      </span>
      <span className="min-w-0 flex-1 wrap-break-word">
        {children}
        <span className="sr-only">, {t(s.label)}</span>
      </span>
      {duration != null && (
        <span className="shrink-0 text-p3 leading-[1lh] text-secondary tabular-nums">{duration}</span>
      )}
    </li>
  );
}
