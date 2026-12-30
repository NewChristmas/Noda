import { useState } from 'react';
import { ArrowsLeftRight, Check, CreditCard, PaperPlaneTilt, Plus } from 'lucevias';
import { Avatar } from '../../components/Avatar/Avatar';
import { BalanceCard } from '../../components/BalanceCard/BalanceCard';
import { Button } from '../../components/Button/Button';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { Link } from '../../components/Link/Link';
import { List, ListItem } from '../../components/ListItem/ListItem';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { Progress } from '../../components/Progress/Progress';
import { QuickAction, QuickActions } from '../../components/QuickActions/QuickActions';
import { Section } from '../../components/SectionHeader/SectionHeader';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { StatusLine } from '../../components/StatusLine/StatusLine';
import { AppScreen, AppTabs, LinkRow, people, RowIcon, usd } from './parts';

const payments = [
  { id: 1, title: 'Green Market', description: 'Today', amount: -42.8 },
  { id: 2, title: people.maria.name, description: 'Yesterday', amount: 120 },
  { id: 3, title: 'City Taxi', description: 'Yesterday', amount: -11.4 },
  { id: 4, title: 'Corner Coffee', description: 'December 27', amount: -4.5 },
];
const steps = [
  { title: 'Account opened', icon: <Check />, isDone: true },
  { title: 'Phone confirmed', icon: <Check />, isDone: true },
  { title: 'Add money', icon: <Plus />, description: 'From $1, by card or transfer' },
  { title: 'Get a card', icon: <CreditCard />, description: 'Free, works right away' },
];
const signed = (amount: number) => `${amount > 0 ? '+' : '−'}${usd(Math.abs(amount), true)}`;

/** One home screen in all its states. The header, the actions and the titles never move: only the data changes. */
export function Overview({ state = 'ready' }: { state?: 'ready' | 'loading' | 'new' | 'offline' }) {
  const [isWaiting, setWaiting] = useState(true);
  const [isTrying, setTrying] = useState(false);
  const isLoading = state === 'loading';
  const isNew = state === 'new';
  const isOffline = state === 'offline';

  const retry = () => {
    setTrying(true);
    setTimeout(() => setTrying(false), 1500);
  };

  return (
    <AppScreen tone="tinted" footer={<AppTabs selected="home" />}>
      <PageHeader title="Home" actions={<Avatar name={people.me.name} color="blue" size={40} />} />
      {isOffline && (
        <StatusLine
          type={isTrying ? 'updating' : 'offline'}
          action={
            !isTrying && (
              <Link size="md" onPress={retry} className="whitespace-nowrap">
                Try now
              </Link>
            )
          }
        >
          {isTrying ? 'Connecting…' : 'No connection. Data from 14:20'}
        </StatusLine>
      )}
      <Section variant="island" aria-busy={isLoading}>
        {isLoading ? (
          <div className="flex flex-col gap-16">
            {/* As tall as the balance it stands for, so nothing jumps when the data comes. */}
            <div className="flex flex-col gap-4">
              <div className="flex min-h-32 items-center">
                <h2 className="m-0 text-p2 text-secondary">Everyday</h2>
              </div>
              <div className="flex h-40 items-center">
                <Skeleton width={160} height={32} />
              </div>
              <div className="flex h-16 items-center">
                <Skeleton width={96} />
              </div>
            </div>
            <Actions />
          </div>
        ) : (
          <BalanceCard
            variant="plain"
            title="Everyday"
            value={isNew ? 0 : 1240.5}
            currency="USD"
            caption={isNew ? 'Ready for your first money' : 'Card •• 4417'}
          >
            <Actions isOffline={isOffline} isNew={isNew} />
          </BalanceCard>
        )}
      </Section>
      {isNew && (
        <Section variant="island" title="First steps" isFlush>
          <div className="px-16 pt-4 pb-8">
            <Progress aria-label="First steps" value={50} valueLabel="2 of 4" size="sm" color="success" />
          </div>
          <List aria-label="First steps">
            {steps.map((s) =>
              s.isDone ? (
                <ListItem
                  key={s.title}
                  lines={1}
                  title={<span className="text-secondary">{s.title}</span>}
                  startContent={<RowIcon>{s.icon}</RowIcon>}
                  endContent={<span className="font-regular text-secondary">Done</span>}
                />
              ) : (
                <LinkRow key={s.title} icon={s.icon} title={s.title} description={s.description} />
              ),
            )}
          </List>
        </Section>
      )}
      {isOffline && isWaiting && (
        <Section variant="island" title="Waiting for a connection" isFlush>
          <List aria-label="Waiting for a connection">
            <ListItem
              title={people.leo.name}
              description="$25, sent once online"
              startContent={<Avatar name={people.leo.name} color={people.leo.color} size={40} />}
              endContent={
                <Button
                  size="sm"
                  variant="secondary"
                  aria-label="Cancel $25 to Leo Martin"
                  onPress={() => setWaiting(false)}
                >
                  Cancel
                </Button>
              }
            />
          </List>
        </Section>
      )}
      <Section variant="island" title="Recent payments" isFlush={!isNew} aria-busy={isLoading}>
        {isNew ? (
          <EmptyState
            size="sm"
            titleLevel={3}
            title="No payments yet"
            description="Your first one will appear here."
            className="mx-auto"
          />
        ) : isLoading ? (
          <ul aria-label="Loading payments" className="m-0 list-none p-0">
            {payments.map((p) => (
              <li key={p.id} className="flex h-72 items-center gap-16 px-16">
                <Skeleton shape="circle" />
                <div className="flex min-w-0 flex-1 flex-col gap-12">
                  <Skeleton width="60%" />
                  <Skeleton width="40%" />
                </div>
                <Skeleton width={56} />
              </li>
            ))}
          </ul>
        ) : (
          <List aria-label="Recent payments">
            {payments.map((p) => (
              <ListItem
                key={p.id}
                title={p.title}
                description={p.description}
                startContent={
                  p.amount > 0 ? (
                    <Avatar name={p.title} color={people.maria.color} size={40} />
                  ) : (
                    <Avatar name={p.title} size={40} />
                  )
                }
                endContent={<span className="tabular-nums">{signed(p.amount)}</span>}
              />
            ))}
          </List>
        )}
      </Section>
    </AppScreen>
  );
}

/** They work before the data comes. Without a connection an exchange is off: its rate would be old. */
function Actions({ isOffline, isNew }: { isOffline?: boolean; isNew?: boolean }) {
  return (
    <QuickActions aria-label="Account actions">
      <QuickAction icon={<Plus />}>Add</QuickAction>
      <QuickAction icon={<PaperPlaneTilt />} isDisabled={isNew}>
        Send
      </QuickAction>
      <QuickAction icon={<ArrowsLeftRight />} isDisabled={isNew || isOffline}>
        Exchange
      </QuickAction>
    </QuickActions>
  );
}
