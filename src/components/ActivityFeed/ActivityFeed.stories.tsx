import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  ArrowsLeftRight,
  At,
  ChatCircle,
  Check,
  CreditCard,
  PaperPlaneTilt,
  PencilSimple,
  Plus,
  Warning,
} from 'lucevias';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { opened } from '../../../.storybook/opened';
import { Avatar } from '../Avatar/Avatar';
import { Button } from '../Button/Button';
import { Section } from '../SectionHeader/SectionHeader';
import { ActivityFeed, ActivityFeedGroup, ActivityFeedItem } from './ActivityFeed';
import { ActivityFeedUndo } from './ActivityFeedUndo';

const meta = {
  title: 'Data Display/Activity Feed',
  component: ActivityFeed,
  subcomponents: { ActivityFeedGroup, ActivityFeedItem, ActivityFeedUndo } as never,
  args: { variant: 'plain', size: 'md', 'aria-label': 'Notifications' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['plain', 'connected'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-400">
        <Story />
      </div>
    ),
  ],
  render: (args) => {
    const size = args.size === 'sm' ? 32 : 40;
    return (
      <ActivityFeed {...args}>
        <ActivityFeedGroup title="Today">
          <ActivityFeedItem
            avatar={<Avatar name="Maria Sokolova" color="purple" size={size} />}
            icon={<ChatCircle weight="fill" />}
            color="accent"
            actor="Maria Sokolova"
            action={
              <>
                commented on <strong>Home screen</strong>
              </>
            }
            time="5 min ago"
            dateTime="2026-03-14T09:36"
            description="The balance reads well now. Can we try the cards a little closer together?"
            isUnread
            onPress={() => {}}
          />
          <ActivityFeedItem
            avatar={<Avatar name="Daniel Reed" color="teal" size={size} />}
            icon={<Plus weight="bold" />}
            color="success"
            actor="Daniel Reed"
            action={
              <>
                joined the <strong>Mobile app</strong> team
              </>
            }
            time="1 hour ago"
            dateTime="2026-03-14T08:40"
            isUnread
            onPress={() => {}}
          />
        </ActivityFeedGroup>
        <ActivityFeedGroup title="Yesterday">
          <ActivityFeedItem
            icon={<Warning weight="fill" />}
            color="warning"
            action="Your storage is 90% full"
            time="6:20 PM"
            dateTime="2026-03-13T18:20"
            isUnread={false}
            onPress={() => {}}
          />
          <ActivityFeedItem
            avatar={<Avatar name="Aleksey Kolesnikov" color="blue" size={size} />}
            icon={<At weight="bold" />}
            actor="Aleksey Kolesnikov"
            action={
              <>
                mentioned you in <strong>Release notes</strong>
              </>
            }
            time="11:05 AM"
            dateTime="2026-03-13T11:05"
            isUnread={false}
            onPress={() => {}}
          />
        </ActivityFeedGroup>
      </ActivityFeed>
    );
  },
} satisfies Meta<typeof ActivityFeed>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** For a popover or a side panel. */
export const Small: Story = { args: { size: 'sm' } };

/** The history of one thing: nothing to read, nothing to open. */
export const History: Story = {
  args: { variant: 'connected', 'aria-label': 'History of the invoice' },
  render: (args) => (
    <ActivityFeed {...args}>
      <ActivityFeedItem
        icon={<Check weight="bold" />}
        color="success"
        action="Invoice paid in full"
        time="March 14, 9:12 AM"
        dateTime="2026-03-14T09:12"
      />
      <ActivityFeedItem
        avatar={<Avatar name="Maria Sokolova" color="purple" />}
        icon={<ChatCircle weight="fill" />}
        color="accent"
        actor="Maria Sokolova"
        action="left a comment"
        time="March 13, 4:30 PM"
        dateTime="2026-03-13T16:30"
        description="The amount is right. I sent it to accounting, they pay on Fridays."
      />
      <ActivityFeedItem
        avatar={<Avatar name="Aleksey Kolesnikov" color="blue" />}
        icon={<PencilSimple weight="fill" />}
        actor="Aleksey Kolesnikov"
        action={
          <>
            changed the due date from <strong>March 15</strong> to <strong>March 20</strong>
          </>
        }
        time="March 12, 10:04 AM"
        dateTime="2026-03-12T10:04"
      />
      <ActivityFeedItem
        avatar={<Avatar name="Aleksey Kolesnikov" color="blue" />}
        icon={<Plus weight="bold" />}
        actor="Aleksey Kolesnikov"
        action={
          <>
            created invoice <strong>#1042</strong> for $1,280.00
          </>
        }
        time="March 12, 9:58 AM"
        dateTime="2026-03-12T09:58"
      />
    </ActivityFeed>
  ),
};

/** Buttons under the text keep their own press. */
export const WithActions: Story = {
  render: function Render(args) {
    const [answer, setAnswer] = useState<string>();
    return (
      <ActivityFeed {...args}>
        <ActivityFeedItem
          avatar={<Avatar name="Maria Sokolova" color="purple" />}
          actor="Maria Sokolova"
          action={
            <>
              invited you to <strong>Spring campaign</strong>
            </>
          }
          time={answer ?? '12 min ago'}
          isUnread={!answer}
        >
          {!answer && (
            <>
              <Button size="sm" onPress={() => setAnswer('You joined')}>
                Accept
              </Button>
              <Button size="sm" variant="secondary" onPress={() => setAnswer('You declined')}>
                Decline
              </Button>
            </>
          )}
        </ActivityFeedItem>
        <ActivityFeedItem
          avatar={<Avatar name="Daniel Reed" color="teal" />}
          actor="Daniel Reed"
          action={
            <>
              requested <strong>$42.00</strong>
            </>
          }
          time="2 hours ago"
          description="Dinner on Friday"
        >
          <Button size="sm">Pay</Button>
        </ActivityFeedItem>
      </ActivityFeed>
    );
  },
};

const payments = [
  {
    id: 'salary',
    icon: <ArrowsLeftRight weight="bold" />,
    color: 'success',
    action: (
      <>
        You received <strong>$2,400.00</strong> from Northwind
      </>
    ),
    time: '9:12 AM',
  },
  {
    id: 'card',
    icon: <CreditCard weight="bold" />,
    color: 'danger',
    action: (
      <>
        A payment of <strong>$18.90</strong> was declined
      </>
    ),
    time: '8:47 AM',
    description: 'Not enough money on the card •• 7310',
  },
  {
    id: 'limit',
    icon: <Warning weight="bold" />,
    color: 'warning',
    action: 'You have used 90% of the monthly limit',
    time: 'Yesterday',
  },
] as const;

/** Pressing a row marks it as read; the button in the header marks them all. */
export const MarkAsRead: Story = {
  render: function Render(args) {
    const [unread, setUnread] = useState<string[]>(['salary', 'card']);
    return (
      <Section
        title="Notifications"
        isFlush
        actions={
          <Button size="sm" variant="ghost" isDisabled={!unread.length} onPress={() => setUnread([])}>
            Mark all as read
          </Button>
        }
      >
        <ActivityFeed {...args} className="px-4">
          {payments.map(({ id, ...event }) => (
            <ActivityFeedItem
              key={id}
              {...event}
              isUnread={unread.includes(id)}
              onPress={() => setUnread((ids) => ids.filter((i) => i !== id))}
            />
          ))}
        </ActivityFeed>
      </Section>
    );
  },
};

export const MarkAsReadInteraction: Story = {
  ...MarkAsRead,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: /received \$2,400.00 from Northwind ?, unread/ }));
    await expect(c.getByRole('button', { name: /received/ })).not.toHaveAccessibleName(/unread/);
    await userEvent.tab();
    await expect(c.getByRole('button', { name: /declined ?, unread/ })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(c.queryByRole('button', { name: /unread/ })).toBeNull();
    await expect(c.getByRole('button', { name: 'Mark all as read' })).toBeDisabled();
  },
};

const open = fn();
const pay = fn();
export const NestedPressInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <ActivityFeed {...args}>
      <ActivityFeedItem
        action="Daniel Reed requested $42.00"
        description="Dinner on Friday"
        time="Today"
        onPress={open}
      >
        <Button size="sm" onPress={pay}>
          Pay
        </Button>
      </ActivityFeedItem>
    </ActivityFeed>
  ),
  play: async ({ canvasElement }) => {
    open.mockClear();
    pay.mockClear();
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'Pay' }));
    await expect(pay).toHaveBeenCalledOnce();
    await expect(open).not.toHaveBeenCalled();
    // What lies under the middle of the details is the press zone of the row.
    const { left, top, width, height } = c.getByText('Dinner on Friday').getBoundingClientRect();
    const hit = document.elementFromPoint(left + width / 2, top + height / 2);
    await userEvent.click(hit as Element);
    await expect(open).toHaveBeenCalledOnce();
  },
};

/** What an assistant did with an invoice. “Undo” on the oldest change takes the newer ones along; the sent email stays. */
export const Undo: Story = {
  args: { variant: 'connected', 'aria-label': 'What the assistant did' },
  render: function Render(args) {
    const [undone, setUndone] = useState<string[]>([]);
    const undo = (...ids: string[]) => setUndone((all) => [...new Set([...all, ...ids])]);
    const redo = (...ids: string[]) => setUndone((all) => all.filter((id) => !ids.includes(id)));
    return (
      <ActivityFeed {...args}>
        <ActivityFeedItem
          icon={<PaperPlaneTilt weight="bold" />}
          actor="Billing assistant"
          action={
            <>
              sent the invoice to <strong>Northwind</strong>
            </>
          }
          time="9:16 AM"
        >
          <ActivityFeedUndo blocked="The email has been delivered, it can’t be taken back" />
        </ActivityFeedItem>
        <ActivityFeedItem
          icon={<Plus weight="bold" />}
          actor="Billing assistant"
          action="set a payment reminder"
          time="9:15 AM"
          changes={[{ label: 'Reminder', after: 'March 18' }]}
          isUndone={undone.includes('reminder')}
        >
          <ActivityFeedUndo
            onUndo={() => undo('reminder')}
            onRedo={undone.includes('invoice') ? undefined : () => redo('reminder')}
          />
        </ActivityFeedItem>
        <ActivityFeedItem
          icon={<PencilSimple weight="bold" />}
          actor="Billing assistant"
          action={
            <>
              changed invoice <strong>#1042</strong>
            </>
          }
          time="9:12 AM"
          changes={[
            { label: 'Due date', before: 'March 15', after: 'March 20' },
            { label: 'Total', before: '$1,280.00', after: '$1,152.00' },
          ]}
          isUndone={undone.includes('invoice')}
        >
          <ActivityFeedUndo
            onUndo={() => undo('invoice', 'reminder')}
            onRedo={() => redo('invoice', 'reminder')}
            alsoUndone={undone.includes('reminder') ? [] : ['The payment reminder on March 18']}
            notUndone={['The email to Northwind: it has been delivered']}
          />
        </ActivityFeedItem>
      </ActivityFeed>
    );
  },
};

export const UndoOpenInteraction: Story = {
  ...Undo,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Undo', description: /changed invoice #1042/ });
    await userEvent.click(button);
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    const dialog = within(await opened('dialog', 'Undo this action?'));
    await expect(dialog.getByRole('button', { name: 'Cancel' })).toHaveFocus();
    await expect(dialog.getByText('The payment reminder on March 18')).toBeVisible();
    await expect(dialog.getByText('The email to Northwind: it has been delivered')).toBeVisible();
  },
};

export const UndoInteraction: Story = {
  ...Undo,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const closed = () => waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    // The change with consequences asks first. Cancel changes nothing.
    const button = c.getByRole('button', { name: 'Undo', description: /changed invoice #1042/ });
    await userEvent.click(button);
    await opened('dialog');
    await userEvent.keyboard('{Escape}');
    await closed();
    await expect(c.queryByText('Undone')).toBeNull();
    await waitFor(() => expect(button).toHaveFocus());

    await userEvent.keyboard('{Enter}');
    await opened('dialog');
    await userEvent.click(screen.getByRole('button', { name: 'Undo 2 actions' }));
    await closed();
    await expect(c.getAllByText('Undone')).toHaveLength(2);
    // The same button brings it all back, so the focus stays.
    await expect(button).toHaveAccessibleName('Redo');
    await waitFor(() => expect(button).toHaveFocus());
    await userEvent.keyboard('{Enter}');
    await expect(c.queryByText('Undone')).toBeNull();

    // Without consequences it undoes at once.
    await userEvent.click(c.getByRole('button', { name: 'Undo', description: /payment reminder/ }));
    await expect(screen.queryByRole('dialog')).toBeNull();
    await expect(c.getAllByText('Undone')).toHaveLength(1);
  },
};

/** Without `onRedo` the button goes, and the focus moves to “Undone”. */
export const UndoOnceInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  render: function Render(args) {
    const [undone, setUndone] = useState<string[]>([]);
    return (
      <ActivityFeed {...args}>
        {['Archived the chat', 'Renamed the chat'].map((action, i) => (
          <ActivityFeedItem key={action} action={action} isUndone={undone.includes(action)}>
            <ActivityFeedUndo
              onUndo={() => setUndone((all) => [...all, action])}
              notUndone={i ? ['The notice to the members'] : undefined}
            />
          </ActivityFeedItem>
        ))}
      </ActivityFeed>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { description: 'Archived the chat' }));
    await waitFor(() => expect(c.getByText('Undone')).toHaveFocus());
    await userEvent.click(c.getByRole('button', { description: 'Renamed the chat' }));
    const dialog = within(await opened('dialog'));
    await userEvent.click(dialog.getByRole('button', { name: 'Undo' }));
    await waitFor(() => expect(c.getAllByText('Undone')[1]).toHaveFocus());
    // React Aria gives the focus back a frame later: it must not take it away.
    await new Promise((done) => setTimeout(done, 100));
    await expect(c.getAllByText('Undone')[1]).toHaveFocus();
  },
};
