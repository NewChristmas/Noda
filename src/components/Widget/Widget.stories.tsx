import type { Meta, StoryObj } from '@storybook/react-vite';
import { NumberValue } from '../NumberValue/NumberValue';
import { TrendChip } from '../TrendChip/TrendChip';
import { Widget } from './Widget';

const meta = {
  title: 'Data Display/Widget',
  component: Widget,
  args: {
    variant: 'secondary',
    title: 'Spending this month',
    description: '1–30 November',
    trend: (
      <TrendChip trend="down" size="sm">
        3.3%
      </TrendChip>
    ),
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['secondary', 'outline'] },
    trend: { control: false },
    children: { control: false },
  },
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Widget>;
export default meta;
type Story = StoryObj<typeof meta>;

const bars = [30, 52, 40, 68, 56, 74, 48, 62, 86, 56, 70, 80];

const content = (
  <>
    <NumberValue
      size="lg"
      value={48250}
      locale="ru-RU"
      formatOptions={{ style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }}
    />
    <div
      role="img"
      aria-label="Bar chart of daily spending; the last bar, the current period, is highlighted"
      className="flex h-120 items-end gap-8"
    >
      {bars.map((h, i) => (
        <div
          key={i}
          className={`flex-1 rounded-(--shape-widget-bar) ${i === bars.length - 1 ? 'bg-accent' : 'bg-accent-muted'}`}
          style={{ height: `${h}%` }}
        />
      ))}
    </div>
  </>
);

export const Playground: Story = { render: (args) => <Widget {...args}>{content}</Widget> };

export const Outline: Story = { args: { variant: 'outline' }, render: (args) => <Widget {...args}>{content}</Widget> };

export const WithoutTrend: Story = {
  args: { trend: undefined, description: undefined },
  render: (args) => <Widget {...args}>{content}</Widget>,
};
