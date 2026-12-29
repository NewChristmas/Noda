import type { Meta, StoryObj } from '@storybook/react-vite';
import { Calendar, Warning, X } from 'lucevias';
import { Button } from '../Button/Button';
import { Timeline, TimelineItem } from './Timeline';

const meta = {
  title: 'Data Display/Timeline',
  component: Timeline,
  subcomponents: { TimelineItem } as never,
  args: { size: 'md', density: 'comfortable', axis: 'start', placement: 'end', 'aria-label': 'Payment history' },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    density: { control: 'inline-radio', options: ['comfortable', 'compact'] },
    axis: { control: 'inline-radio', options: ['start', 'center'] },
    placement: { control: 'inline-radio', options: ['end', 'start', 'alternate'] },
  },
  decorators: [
    (Story, { args }) => (
      <div className={args.axis === 'center' ? 'w-full max-w-640' : 'w-full max-w-360'}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Timeline>;
export default meta;
type Story = StoryObj<typeof meta>;

const items = (marker: 'dot' | 'icon') => (
  <>
    <TimelineItem
      marker={marker}
      color="success"
      title="Payment sent"
      time="9:12 AM"
      dateTime="2026-03-14T09:12"
      description="$125.00 to Aleksey K. from •• 4821"
    />
    <TimelineItem
      marker={marker}
      color="current"
      title="Card linked"
      time="Yesterday"
      dateTime="2026-03-13"
      description="Visa •• 4821 added to Apple Pay"
    />
    <TimelineItem
      marker={marker}
      color="warning"
      icon={<Warning weight="bold" />}
      title="Limit almost reached"
      time="Mar 12"
      dateTime="2026-03-12"
      description="90% of the monthly limit is used"
    />
    <TimelineItem
      marker={marker}
      color="danger"
      icon={<X weight="bold" />}
      title="Payment declined"
      time="Mar 10"
      dateTime="2026-03-10"
      description="Not enough money on •• 7310"
    />
    <TimelineItem
      marker={marker}
      title="Account opened"
      time="Mar 1"
      dateTime="2026-03-01"
      description="Welcome to the bank"
    />
  </>
);

export const Playground: Story = { render: (args) => <Timeline {...args}>{items('dot')}</Timeline> };

export const IconMarkers: Story = { render: (args) => <Timeline {...args}>{items('icon')}</Timeline> };

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-32">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <div key={size}>
          <Timeline {...args} size={size} aria-label={`Size ${size}`}>
            {items('icon')}
          </Timeline>
        </div>
      ))}
    </div>
  ),
};

export const Compact: Story = {
  args: { density: 'compact' },
  render: (args) => <Timeline {...args}>{items('dot')}</Timeline>,
};

export const CenterAxis: Story = {
  args: { axis: 'center', placement: 'end' },
  render: (args) => <Timeline {...args}>{items('dot')}</Timeline>,
};

export const Alternate: Story = {
  args: { axis: 'center', placement: 'alternate' },
  render: (args) => <Timeline {...args}>{items('icon')}</Timeline>,
};

export const WithContent: Story = {
  render: (args) => (
    <Timeline {...args} aria-label="Order tracking">
      <TimelineItem
        marker="icon"
        color="current"
        icon={<Calendar weight="bold" />}
        title="Delivery scheduled"
        time="Tomorrow"
        description="Between 10 AM and 2 PM"
      >
        <Button variant="outline" size="sm">
          Change date
        </Button>
      </TimelineItem>
      <TimelineItem
        marker="icon"
        color="success"
        title="Order shipped"
        time="Mar 12"
        description="Parcel handed to the courier"
      />
      <TimelineItem marker="icon" color="muted" title="Order placed" time="Mar 10" />
    </Timeline>
  ),
};
