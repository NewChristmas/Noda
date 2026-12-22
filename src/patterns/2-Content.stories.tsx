import type { Meta, StoryObj } from '@storybook/react-vite';
import { CaretLeft } from 'lucevias';
import { Button } from '../components/Button/Button';
import { IconButton } from '../components/IconButton/IconButton';
import { Navbar } from '../components/Navbar/Navbar';
import { Island, Screen } from './Screen';
import { PaymentRows } from './data';

const meta = {
  title: 'Patterns/2 Content',
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Cards on a tinted page: lists live in card islands, depth comes from tone. Text sits on one line 24 from the screen edge: page padding 8 plus card padding 16.',
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const note = (story: string) => ({ docs: { description: { story } } });
const header = (
  <Navbar
    variant="mobile"
    start="Account"
    menu={<IconButton variant="ghost" icon={<CaretLeft />} aria-label="Back" />}
  />
);

export const CardWithRows: Story = {
  name: '2.1 · Card with a title and rows',
  parameters: note(
    'Title in the card, “See all” on the right, rows flush to the card edges. A block never scrolls inside itself: show a few rows and lead to the full list. 12 between cards.',
  ),
  render: () => (
    <Screen header={header}>
      <Island
        title="Recent payments"
        end={
          <Button variant="ghost" size="sm">
            See all
          </Button>
        }
      >
        <PaymentRows />
      </Island>
      <Island
        title="Upcoming"
        end={
          <Button variant="ghost" size="sm">
            See all
          </Button>
        }
      >
        <PaymentRows count={1} />
      </Island>
    </Screen>
  ),
};

export const MutedIsland: Story = {
  name: '2.2 · Grey island inside a card',
  parameters: note(
    'A grey island groups things inside a white card: summary tiles, a hint, a total. Its corner is concentric: card radius minus the 16 padding, via `nested-radius`.',
  ),
  render: () => (
    <Screen header={header}>
      <Island title="This month">
        <div className="grid grid-cols-2 gap-8 p-16 [--pad:16px] [--radius-outer:var(--shape-card-container)]">
          {[
            ['Spent', '$1,284.50'],
            ['Received', '$4,250.00'],
          ].map(([label, value]) => (
            <div key={label} className="nested-radius flex flex-col gap-4 bg-secondary p-12">
              <span className="text-p3 text-secondary">{label}</span>
              <span className="text-p1 font-medium">{value}</span>
            </div>
          ))}
        </div>
      </Island>
      <Island title="Recent payments">
        <PaymentRows count={2} />
      </Island>
    </Screen>
  ),
};
