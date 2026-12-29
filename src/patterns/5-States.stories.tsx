import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../components/Button/Button';
import { EmptyState } from '../components/EmptyState/EmptyState';
import { ListItem } from '../components/ListItem/ListItem';
import { SearchField } from '../components/SearchField/SearchField';
import { StatusLine } from '../components/StatusLine/StatusLine';
import { Skeleton } from '../components/Skeleton/Skeleton';
import { Island, Screen } from './Screen';
import { PaymentRows } from './data';

const meta = {
  title: 'Patterns/5 States',
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Loading, empty, error, offline and success on the same screen. Content does not jump between states: the header and card titles stay where they are, only the card body changes.',
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const note = (story: string) => ({ docs: { description: { story } } });
const title = <h1 className="px-16 pt-16 pb-8 font-heading text-h3">Payments</h1>;
const see = (
  <Button variant="ghost" size="sm">
    See all
  </Button>
);

export const FirstLoad: Story = {
  name: '5.1 · First load',
  parameters: note(
    'Titles, “See all” and buttons are already in place; only amounts and rows shimmer. Skeletons repeat the shape of the rows, so nothing moves when the data arrives. A spinner is only for work with no known shape.',
  ),
  render: () => (
    <Screen header={title}>
      <Island title="Recent payments" end={see}>
        <ul aria-busy="true" aria-label="Loading payments">
          {[0, 1, 2].map((i) => (
            <li key={i} className="flex h-72 items-center gap-16 px-16">
              <Skeleton shape="circle" />
              <div className="flex flex-1 flex-col gap-8">
                <Skeleton width="60%" />
                <Skeleton width="40%" />
              </div>
              <Skeleton width={56} />
            </li>
          ))}
        </ul>
      </Island>
    </Screen>
  ),
};

export const Empty: Story = {
  name: '5.2 · Empty',
  parameters: note(
    'Inside the card where the data will appear: icon, title, short text and the button for the first step. Not a blank page and not a separate screen.',
  ),
  render: () => (
    <Screen header={title}>
      <Island title="Recent payments">
        <div className="flex justify-center pb-8">
          <EmptyState
            size="sm"
            title="No payments yet"
            description="Payments you make will appear here."
            actions={<Button size="sm">Make a payment</Button>}
          />
        </div>
      </Island>
    </Screen>
  ),
};

export const LoadError: Story = {
  name: '5.3 · Load error',
  parameters: note(
    'The request failed and there is no data: the error sits in the same card with “Try again”. The rest of the screen keeps working.',
  ),
  render: () => (
    <Screen header={title}>
      <Island title="Balance">
        <p className="px-16 pb-16 font-heading text-h4">$3,105.20</p>
      </Island>
      <Island title="Recent payments">
        <div className="flex justify-center pb-8">
          <EmptyState
            variant="error"
            size="sm"
            title="Couldn’t load payments"
            description="Something went wrong on our side."
            actions={
              <Button size="sm" variant="secondary">
                Try again
              </Button>
            }
          />
        </div>
      </Island>
    </Screen>
  ),
};

export const Offline: Story = {
  name: '5.4 · No connection',
  parameters: note(
    'No network is not a failure. The last data stays on screen; a quiet grey line above the cards says how old it is. No red, no toast, no button: it updates by itself when the network is back.',
  ),
  render: () => (
    <Screen header={title}>
      <StatusLine className="px-16">No connection · data as of 14:20</StatusLine>
      <Island title="Recent payments" end={see}>
        <PaymentRows />
      </Island>
    </Screen>
  ),
};

export const Success: Story = {
  name: '5.5 · Success screen',
  parameters: note(
    'A significant result gets its own screen: what happened, what comes next, one button. A small result gets a toast (4.3).',
  ),
  render: () => (
    <Screen>
      <EmptyState
        variant="success"
        size="fullscreen"
        titleLevel={1}
        title="Transfer sent"
        description="$120.00 to Aleksey Kolesnikov. It usually arrives within a minute."
        actions={
          <>
            <Button>Done</Button>
            <Button variant="ghost">View receipt</Button>
          </>
        }
      />
    </Screen>
  ),
};

export const NoResults: Story = {
  name: '5.6 · Nothing found',
  parameters: note(
    'Search stays filled in, so the person sees what was searched. The empty result sits where the list would be and offers the way out: clear the search, not “Try again”.',
  ),
  render: () => (
    <Screen
      header={
        <div className="px-16 pt-16 pb-8">
          <SearchField aria-label="Search payments" defaultValue="Coffe Lba" />
        </div>
      }
    >
      <Island>
        <div className="flex justify-center py-8">
          <EmptyState
            variant="no-results"
            size="sm"
            title="Nothing found for “Coffe Lba”"
            description="Check the spelling or search by amount."
            actions={
              <Button size="sm" variant="secondary">
                Clear search
              </Button>
            }
          />
        </div>
      </Island>
    </Screen>
  ),
};

const history = Array.from({ length: 12 }, (_, i) => ({
  id: String(i),
  title: ['Coffee Lab', 'Uber', 'Spotify', 'Grocery Market'][i % 4],
  description: `Nov ${20 - i}`,
  amount: `−$${(9.5 + i * 3.25).toFixed(2)}`,
}));

function ShowMoreList() {
  const [count, setCount] = useState(4);
  const left = history.length - count;
  return (
    <Screen header={title}>
      <Island title="Payments to Aleksey">
        <ul>
          {history.slice(0, count).map((p) => (
            <ListItem key={p.id} title={p.title} description={p.description} endContent={p.amount} />
          ))}
        </ul>
        {left > 0 && (
          <div className="px-8 pb-8">
            <Button variant="ghost" fullWidth onPress={() => setCount((c) => Math.min(c + 4, history.length))}>
              Show {Math.min(4, left)} more
            </Button>
          </div>
        )}
      </Island>
    </Screen>
  );
}

export const ShowMore: Story = {
  name: '5.7 · Show more',
  parameters: note(
    'A finite part of a screen grows by a button, “Show 4 more”, and the button says how many. An endless feed loads by itself with skeleton rows instead (5.1). The list never jumps: new rows appear under the old ones.',
  ),
  render: () => <ShowMoreList />,
};
