import {
  createContext,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { Button as AriaButton, Disclosure, DisclosurePanel } from 'react-aria-components';
import { CaretDown, Hand, UserCircle, WarningCircle } from 'lucevias';
import { cx } from '../../utils/cx';
import { SPRING } from '../../utils/spring';
import { AgentCard, type AgentCardProps } from '../AgentCard/AgentCard';
import { Avatar } from '../Avatar/Avatar';
import { Badge } from '../Badge/Badge';
import { Card } from '../Card/Card';
import { useAppLocale, useMessages } from '../LocaleProvider/useMessages';
import { branchOf, chartWidth, ROOMY_CARD } from './team';

interface AgentTreeMember {
  /** Unique in the tree: `collapsedIds` names branches by it. */
  id: string;
  name: string;
  /** An `Avatar` of 40 px. Default: a robot, or a person for `kind: 'person'`. */
  avatar?: ReactNode;
  /** Who this one started or leads. */
  team?: AgentTreeItem[];
}

export interface AgentTreeAgent
  extends AgentTreeMember,
    Pick<
      AgentCardProps,
      'model' | 'status' | 'statusLabel' | 'step' | 'duration' | 'request' | 'actions' | 'usedTokens' | 'maxTokens'
    > {
  kind?: 'agent';
  /** What this agent spent by itself, as a number. The tree formats it and adds it up for every branch. */
  cost?: number;
  /** `AgentCardStep`s: the card opens to them. */
  steps?: ReactNode;
}

export interface AgentTreePerson extends AgentTreeMember {
  kind: 'person';
  /** The line under the name: “Product lead”. */
  role?: ReactNode;
}

export type AgentTreeItem = AgentTreeAgent | AgentTreePerson;

/** `auto`: a chart where there is room for it, a list where there is not. */
export type AgentTreeLayout = 'auto' | 'list';

export interface AgentTreeProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The person or the agent at the top, with everyone below in its `team`. */
  root: AgentTreeItem;
  layout?: AgentTreeLayout;
  /** Controlled: the `id`s of the branches that are closed. New agents start open. */
  collapsedIds?: string[];
  defaultCollapsedIds?: string[];
  onCollapsedChange?: (ids: string[]) => void;
  /** How `cost` is written. Default: US dollars. Other money: `{ style: 'currency', currency: 'EUR' }`. */
  formatOptions?: Intl.NumberFormatOptions;
  /** Level of the headings with the names, so the page keeps its order. */
  titleLevel?: AgentCardProps['titleLevel'];
}

interface TreeContext {
  isChart: boolean;
  collapsed: string[];
  toggle: (id: string, isOpen: boolean) => void;
  money: (cost: number) => string;
  titleLevel: NonNullable<AgentCardProps['titleLevel']>;
}

const TreeCtx = createContext<TreeContext | null>(null);
const useTree = () => {
  const tree = useContext(TreeCtx);
  if (!tree) throw new Error('AgentTree parts need an AgentTree.');
  return tree;
};

const DOLLARS: Intl.NumberFormatOptions = { style: 'currency', currency: 'USD' };

/** Who started whom: cards of agents and people joined by lines. Branches close, and every branch adds up its cost. */
export function AgentTree({
  root,
  layout = 'auto',
  collapsedIds,
  defaultCollapsedIds = [],
  onCollapsedChange,
  formatOptions = DOLLARS,
  titleLevel = 3,
  className,
  ...props
}: AgentTreeProps) {
  const locale = useAppLocale() ?? 'en-US';
  const ref = useRef<HTMLDivElement>(null);
  const [fits, setFits] = useState(false);
  const needed = chartWidth(root);

  // Before paint, so a wide page does not flash the list.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setFits(el.clientWidth >= needed);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [needed]);

  const [ownCollapsed, setOwnCollapsed] = useState(defaultCollapsedIds);
  const collapsed = collapsedIds ?? ownCollapsed;
  const toggle = (id: string, isOpen: boolean) => {
    const next = isOpen ? collapsed.filter((other) => other !== id) : [...collapsed, id];
    setOwnCollapsed(next);
    onCollapsedChange?.(next);
  };

  const format = useMemo(() => new Intl.NumberFormat(locale, formatOptions), [locale, formatOptions]);

  return (
    <TreeCtx.Provider
      value={{
        isChart: layout === 'auto' && fits,
        collapsed,
        toggle,
        money: (cost) => format.format(cost),
        titleLevel,
      }}
    >
      <div
        role="group"
        {...props}
        ref={ref}
        style={{ '--accordion-spring': SPRING, ...props.style } as CSSProperties}
        className={cx('w-full min-w-0', className)}
      >
        {/* A parent that is as wide as its content gives the tree this width, or less when it has less. */}
        {layout === 'auto' && (
          <div
            aria-hidden
            className="grid"
            style={{ gridTemplateColumns: `minmax(0, ${chartWidth(root, ROOMY_CARD)}px)` }}
          >
            <span />
          </div>
        )}
        <Member item={root} depth={0} />
      </div>
    </TreeCtx.Provider>
  );
}

/** One card with its branch. The markup is the same in both layouts, so an open card stays open when they switch. */
function Member({ item, depth }: { item: AgentTreeItem; depth: number }) {
  const { isChart } = useTree();
  return (
    <>
      <div className={cx(isChart && depth === 0 && 'mx-auto max-w-400')}>
        {item.kind === 'person' ? <PersonCard person={item} /> : <MemberCard agent={item} />}
      </div>
      {!!item.team?.length && <Team item={item} team={item.team} depth={depth} />}
    </>
  );
}

function MemberCard({ agent }: { agent: AgentTreeAgent }) {
  const { money, titleLevel } = useTree();
  // `id`, `kind` and `team` are the tree's own.
  const { id: _id, kind: _kind, team: _team, cost, steps, ...card } = agent;
  return (
    <AgentCard {...card} cost={cost === undefined ? undefined : money(cost)} titleLevel={titleLevel}>
      {steps}
    </AgentCard>
  );
}

/** The header of an Agent Card without what a person does not have: a status, a model and a cost. */
function PersonCard({ person }: { person: AgentTreePerson }) {
  const Title = `h${useTree().titleLevel}` as const;
  return (
    <Card aria-label={person.name} className="w-full min-w-0">
      <div className="flex gap-12 p-16">
        <span aria-hidden className="flex shrink-0 self-start">
          {person.avatar ?? <Avatar icon={<UserCircle />} />}
        </span>
        <div className="flex min-h-40 min-w-0 flex-1 flex-col justify-center">
          <Title className="m-0 text-p2 font-medium wrap-break-word text-primary">{person.name}</Title>
          {person.role && <p className="m-0 text-p2 wrap-break-word text-secondary">{person.role}</p>}
        </div>
      </div>
    </Card>
  );
}

/** The pill that closes the branch, and the cards under it. */
function Team({ item, team, depth }: { item: AgentTreeItem; team: AgentTreeItem[]; depth: number }) {
  const t = useMessages();
  const { isChart, collapsed, toggle, money } = useTree();
  const isOpen = !collapsed.includes(item.id);
  const inColumns = isChart && depth === 0;
  const { agents, people, waiting, failed, cost } = branchOf(item);
  const size = [
    agents > 0 && t('agentTree.agents', { count: agents }),
    people > 0 && t('agentTree.people', { count: people }),
  ].filter(Boolean);

  return (
    <Disclosure
      isExpanded={isOpen}
      onExpandedChange={(open) => toggle(item.id, open)}
      className="flex min-w-0 flex-col"
    >
      <div
        className={cx(
          'relative flex gap-8',
          inColumns
            ? 'flex-col items-center pt-16 before:absolute before:inset-s-1/2 before:top-0 before:h-16 before:border-s before:border-primary'
            : 'flex-wrap items-center pt-8',
        )}
      >
        <AriaButton
          slot="trigger"
          className="hit-area flex min-h-24 max-w-full cursor-default items-center gap-4 rounded-full border border-secondary bg-primary py-1 ps-3 pe-10 text-start text-p3 text-secondary outline-none transition-[background-color,box-shadow,scale] duration-(--duration-fast) ease-standard press-scale data-hovered:state-hover data-pressed:state-pressed data-focus-visible:focus-ring-inset motion-reduce:transition-none"
        >
          <CaretDown
            aria-hidden
            className={cx(
              'size-16 shrink-0 text-icon-secondary transition-[rotate] duration-(--duration-medium) ease-standard motion-reduce:transition-none',
              isOpen && 'rotate-180',
            )}
          />
          {/* A page has many of these buttons, so each one says whose branch it is. */}
          <span className="sr-only">{item.name}: </span>
          <span className="min-w-0 wrap-break-word tabular-nums">
            {size.join(', ')}
            {cost !== undefined && ` · ${t('agentTree.total', { cost: money(cost) })}`}
          </span>
        </AriaButton>
        {/* What a closed branch hides and a person should still know. Always on the page, so a change is announced. */}
        <span role="status" className="flex max-w-full min-w-0 flex-wrap gap-4 empty:hidden">
          {!isOpen && waiting + failed > 0 && (
            <>
              <span className="sr-only">{item.name}: </span>
              {waiting > 0 && (
                <Badge size="sm" color="warning" startContent={<Hand />}>
                  {t('agentTree.waiting', { count: waiting })}
                </Badge>
              )}
              {failed > 0 && (
                <Badge size="sm" color="danger" startContent={<WarningCircle />}>
                  {t('agentTree.failed', { count: failed })}
                </Badge>
              )}
            </>
          )}
        </span>
      </div>
      <DisclosurePanel className="h-(--disclosure-panel-height) min-w-0 overflow-hidden transition-[height] duration-[400ms] ease-(--accordion-spring) motion-reduce:transition-none">
        <ul
          className={cx(
            'm-0 flex list-none p-0',
            inColumns
              ? 'relative justify-center gap-16 pt-16 before:absolute before:inset-s-1/2 before:top-0 before:h-16 before:border-s before:border-primary'
              : 'flex-col',
          )}
        >
          {team.map((child, i) => (
            <li
              key={child.id}
              className={cx('relative min-w-0', inColumns ? column(i, team.length) : row(i === team.length - 1))}
            >
              <Member item={child} depth={depth + 1} />
            </li>
          ))}
        </ul>
      </DisclosurePanel>
    </Disclosure>
  );
}

/**
 * A card in a list: the line goes down the side, and a branch of it ends at the middle of the avatar. The pieces never lie
 * on top of each other: the color is transparent, so an overlap would be darker.
 */
const row = (isLast: boolean) =>
  cx(
    'ps-24 pt-8 before:absolute before:top-0 before:h-45 before:border-b before:border-primary',
    isLast
      ? 'before:inset-s-12 before:w-12 before:rounded-es-12 before:border-s'
      : 'before:inset-s-13 before:w-11 after:absolute after:inset-s-12 after:inset-y-0 after:border-s after:border-primary',
  );

/** A column of the chart: its piece of the line across the top, as far as the middle of the gap to the next column. */
const column = (i: number, count: number) => {
  const base = 'max-w-400 flex-1 basis-0 pt-16 before:absolute before:top-0 before:h-16 before:border-primary';
  if (count === 1) return cx(base, 'before:inset-s-1/2 before:border-s');
  if (i === 0)
    return cx(base, 'before:inset-s-1/2 before:-inset-e-8 before:rounded-ss-12 before:border-s before:border-t');
  if (i === count - 1)
    return cx(base, 'before:-inset-s-8 before:inset-e-1/2 before:rounded-se-12 before:border-e before:border-t');
  return cx(
    base,
    'before:-inset-x-8 before:border-t after:absolute after:inset-s-1/2 after:top-1 after:h-15 after:border-s after:border-primary',
  );
};
