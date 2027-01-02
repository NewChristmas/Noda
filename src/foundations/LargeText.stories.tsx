import type { Meta, StoryObj } from '@storybook/react-vite';
import { CalendarDate } from '@internationalized/date';
import { FolderOpen, Trash } from 'lucevias';
import { isReadable, LargeText } from '../../.storybook/large-text';
import {
  ActionBar,
  ActivityFeed,
  ActivityFeedItem,
  ActivityFeedUndo,
  AgentCard,
  AgentCardStep,
  AgentTree,
  Alert,
  Avatar,
  Badge,
  Button,
  CellSwitch,
  Checkbox,
  Chip,
  Confirmation,
  ConfirmationAction,
  ConfirmationActions,
  ConfirmationContent,
  ConfirmationDescription,
  ConfirmationOption,
  ConfirmationOptions,
  ConfirmationOwnAnswer,
  ConfirmationRequest,
  ConfirmationTitle,
  DateField,
  DateRangeField,
  Disclosure,
  EmptyState,
  Lanes,
  ListBox,
  ListBoxItem,
  LiveStatus,
  Radio,
  RadioGroup,
  SearchField,
  Select,
  StatusStrip,
  Switch,
  TextArea,
  TextField,
  Transfer,
  TrendChip,
  Widget,
} from '../index';

/** The main components with the text at 200 %. Hidden from the docs, checked by the tests. */
const meta = { title: 'Foundations/Large text', tags: ['!dev', '!autodocs'], play: isReadable } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const period = { start: new CalendarDate(2026, 3, 10), end: new CalendarDate(2026, 3, 17) };

export const Actions: Story = {
  render: () => (
    <LargeText>
      <div className="flex flex-wrap items-center gap-8">
        <Button size="sm">Transfer</Button>
        <Button variant="secondary">Top up</Button>
        <Button size="lg" variant="outline">
          Open an account
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-8">
        <Chip onRemove={() => {}}>Groceries</Chip>
        <Badge>Completed</Badge>
        <TrendChip trend="up">12.5%</TrendChip>
      </div>
      <ActionBar selectedCount={3} onClear={() => {}}>
        <Button size="sm" variant="ghost">
          <FolderOpen aria-hidden />
          Move
        </Button>
        <Button size="sm" variant="danger-soft">
          <Trash aria-hidden />
          Delete
        </Button>
      </ActionBar>
      <Confirmation>
        <ConfirmationRequest>
          <ConfirmationContent>
            <ConfirmationTitle>Run npm install?</ConfirmationTitle>
            <ConfirmationDescription>The command runs in this project.</ConfirmationDescription>
          </ConfirmationContent>
          <ConfirmationActions>
            <ConfirmationAction variant="outline">Deny</ConfirmationAction>
            <ConfirmationAction>Approve</ConfirmationAction>
          </ConfirmationActions>
        </ConfirmationRequest>
      </Confirmation>
      <Confirmation>
        <ConfirmationRequest>
          <ConfirmationContent>
            <ConfirmationTitle>Which database should the app use?</ConfirmationTitle>
          </ConfirmationContent>
          <ConfirmationOptions>
            <ConfirmationOption value="sqlite" description="One file, no server">
              SQLite
            </ConfirmationOption>
            <ConfirmationOwnAnswer />
          </ConfirmationOptions>
        </ConfirmationRequest>
      </Confirmation>
    </LargeText>
  ),
};

export const Fields: Story = {
  render: () => (
    <LargeText>
      <TextField label="Recipient" defaultValue="Aleksey" description="Name on the card" />
      <TextField label="Recipient of the transfer" labelPlacement="inside" defaultValue="Aleksey" />
      <SearchField size="sm" aria-label="Search" defaultValue="Coffee" />
      <TextArea label="Message" defaultValue="For the trip" />
      <Select label="Account" defaultValue="main">
        <ListBoxItem id="main">Everyday</ListBoxItem>
      </Select>
      <DateField label="Date of payment" defaultValue={period.start} />
      <DateRangeField label="Period" size="sm" defaultValue={period} />
    </LargeText>
  ),
};

export const Choices: Story = {
  render: () => (
    <LargeText>
      <Checkbox description="Once a month">Send me the statement</Checkbox>
      <RadioGroup label="Card" defaultValue="a">
        <Radio value="a">Plastic card</Radio>
        <Radio value="b" size="sm">
          Virtual card
        </Radio>
      </RadioGroup>
      <Switch>Notifications about payments</Switch>
      <CellSwitch label="Notifications about payments" />
    </LargeText>
  ),
};

export const Content: Story = {
  render: () => (
    <LargeText>
      <ActivityFeed aria-label="Notifications">
        <ActivityFeedItem
          avatar={<Avatar name="Maria Sokolova" />}
          actor="Maria Sokolova"
          action="requested $42.00"
          time="5 min ago"
          description="Dinner on Friday"
          changes={[{ label: 'Due date', before: 'March 15', after: 'March 20' }]}
          isUnread
        >
          <ActivityFeedUndo />
        </ActivityFeedItem>
      </ActivityFeed>
      <AgentCard
        name="Researcher"
        model="Claude Opus 5.5"
        status="waiting"
        step="Found 14 prices"
        duration="1:24"
        cost="$0.42"
        request="Publish the comparison?"
        actions={<Button size="sm">Publish</Button>}
        defaultOpen
      >
        <AgentCardStep duration="9s">Read the brief</AgentCardStep>
      </AgentCard>
      <AgentTree
        aria-label="Research team"
        root={{
          kind: 'person',
          id: 'aleksey',
          name: 'Aleksey Kolesnikov',
          role: 'Asked for a market report',
          team: [{ id: 'prices', name: 'Price finder', status: 'running', step: 'Opening page 9 of 12', cost: 0.06 }],
        }}
      />
      <LiveStatus
        name="Researcher"
        status="waiting"
        steps={[{ id: 'prices', label: 'Found 14 prices' }]}
        duration="1:24"
        request="Publish the comparison?"
        actions={<Button size="sm">Publish</Button>}
        className="mb-160"
      />
      <Lanes
        aria-label="Market report"
        timeZone="UTC"
        now={Date.UTC(2027, 0, 4, 10, 40)}
        lanes={[
          {
            id: 'prices',
            name: 'Price finder',
            items: [{ id: 'pages', label: 'Opening 12 pricing pages', start: Date.UTC(2027, 0, 4, 10) }],
          },
        ]}
      />
      <StatusStrip
        label="Payments"
        data={[
          { name: 'Yesterday', status: 'down' },
          { name: 'Today', status: 'up' },
        ]}
        uptime={0.9987}
        responseTime={240}
        startLabel="Yesterday"
        endLabel="Today"
      />
      <Alert title="Payment moved" description="The bank is closed on a public holiday." isClosable />
      <Disclosure defaultExpanded>
        <Disclosure.Trigger>How is cashback paid?</Disclosure.Trigger>
        <Disclosure.Panel>On the first day of the month.</Disclosure.Panel>
      </Disclosure>
      <Widget title="Spending" description="This month" trend={<TrendChip trend="down">1 234.5%</TrendChip>}>
        <Widget.Content>Less than in February</Widget.Content>
      </Widget>
      <EmptyState title="No payments yet" description="They will appear here." actions={<Button>Make one</Button>} />
      <div className="h-280">
        <ListBox aria-label="Accounts" selectionMode="single">
          <ListBoxItem id="a" description="Visa">
            Everyday
          </ListBoxItem>
          <ListBoxItem id="b" description="Amex">
            Savings
          </ListBoxItem>
        </ListBox>
      </div>
    </LargeText>
  ),
};

/** Rows of a list in a box of a fixed height keep their own height and scroll. */
export const TwoLists: Story = {
  render: () => (
    <LargeText>
      <Transfer
        titles={['Available', 'Selected']}
        items={['4821', '1029', '5544', '0081', '3300'].map((id) => ({ id, label: `Card •• ${id}`, meta: 'Visa' }))}
        defaultValue={['0081']}
      />
    </LargeText>
  ),
};
