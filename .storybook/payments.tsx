import { ArrowDownLeft, Basket, Coffee, MusicNote, Taxi } from 'lucevias';
import { List as ItemList, ListItem } from '../src/components/ListItem/ListItem';

const icon = (Icon: typeof Taxi, color: string) => (
  <span aria-hidden className={`grid size-40 place-items-center rounded-full ${color} [&_svg]:size-20`}>
    <Icon weight="fill" />
  </span>
);
const groceries = icon(Basket, 'bg-status-success-subtle text-status-success');
const taxi = icon(Taxi, 'bg-status-warning-subtle text-status-warning');
const coffee = icon(Coffee, 'bg-status-danger-subtle text-status-danger');
const music = icon(MusicNote, 'bg-status-info-subtle text-status-info');
const incoming = icon(ArrowDownLeft, 'bg-tertiary text-icon-primary');

const days = [
  {
    day: 'Today',
    rows: [
      { startContent: groceries, title: 'Green Market', description: 'Groceries, 14:20', endContent: '−$42.80' },
      { startContent: taxi, title: 'City Taxi', description: 'Transport, 9:05', endContent: '−$11.40' },
    ],
  },
  {
    day: 'Yesterday',
    rows: [
      { startContent: incoming, title: 'Maria Sokolova', description: 'Dinner on Friday', endContent: '+$120.00' },
      { startContent: coffee, title: 'Corner Coffee', description: 'Cafés, 8:47', endContent: '−$4.50' },
    ],
  },
  {
    day: 'December 21',
    rows: [
      { startContent: music, title: 'Music Family', description: 'Subscription', endContent: '−$9.99' },
      { startContent: groceries, title: 'Green Market', description: 'Groceries, 18:32', endContent: '−$63.15' },
      { startContent: taxi, title: 'City Taxi', description: 'Transport, 10:12', endContent: '−$8.20' },
    ],
  },
];

/** Payments of the last days, for the phone screens in the examples. Not part of the library. */
export const Payments = ({ variant }: { variant?: 'plain' | 'inset' }) => (
  <>
    {days.map(({ day, rows }) => (
      <ItemList key={day} header={day} variant={variant}>
        {rows.map((row, i) => (
          <ListItem key={row.title} {...row} showDivider={i < rows.length - 1} />
        ))}
      </ItemList>
    ))}
  </>
);
