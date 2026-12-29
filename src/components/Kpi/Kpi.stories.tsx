import type { Meta, StoryObj } from '@storybook/react-vite';
import { DotsThree, Diamond } from 'lucevias';
import { IconButton } from '../IconButton/IconButton';
import { Link } from '../Link/Link';
import { TrendChip } from '../TrendChip/TrendChip';
import { Kpi, KpiGroup, type KpiChart, type KpiStatus } from './Kpi';

const series = [20, 23, 29, 31, 28, 27, 33, 40, 43, 41, 44, 50];
// Every status with a line that goes the same way as its trend.
const byStatus: Record<KpiStatus, number[]> = {
  neutral: series,
  success: [18, 19, 24, 30, 33, 32, 35, 41, 46, 47, 46, 50],
  warning: [38, 36, 34, 35, 38, 41, 43, 44, 43, 41, 40, 39],
  danger: [50, 48, 42, 40, 43, 44, 38, 31, 28, 29, 25, 20],
};
const usd = { style: 'currency', currency: 'USD' } as const;

const meta = {
  title: 'Data Display/KPI',
  component: Kpi,
  args: {
    variant: 'default',
    chart: 'sparkline',
    status: 'neutral',
    title: 'Total spending',
    value: 128450.5,
    locale: 'en-US',
    formatOptions: usd,
    minimumFractionDigits: 2,
    chartData: series,
    progressValue: 60,
    trend: (
      <TrendChip trend="up" size="sm">
        3.3%
      </TrendChip>
    ),
    period: 'vs last month',
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['default', 'plain'] },
    chart: { control: 'select', options: ['none', 'sparkline', 'area', 'progress'] },
    status: { control: 'inline-radio', options: ['neutral', 'success', 'warning', 'danger'] },
    trend: { control: false },
    icon: { control: false },
    actions: { control: false },
    footer: { control: false },
  },
} satisfies Meta<typeof Kpi>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const charts: KpiChart[] = ['none', 'sparkline', 'area', 'progress'];
const statuses: KpiStatus[] = ['neutral', 'success', 'warning', 'danger'];

export const Charts: Story = {
  parameters: { layout: 'padded' },
  render: (args) => (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-16">
      {charts.map((chart) => (
        <Kpi key={chart} {...args} chart={chart} />
      ))}
    </div>
  ),
};

export const Statuses: Story = {
  parameters: { layout: 'padded' },
  render: (args) => (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-16">
      {statuses.map((status, i) => (
        <Kpi
          key={status}
          {...args}
          chart="area"
          chartData={byStatus[status]}
          status={status}
          trend={
            <TrendChip trend={(['up', 'up', 'neutral', 'down'] as const)[i]} size="sm">
              3.3%
            </TrendChip>
          }
        />
      ))}
    </div>
  ),
};

export const Plain: Story = { args: { variant: 'plain' } };

export const IconActionsFooter: Story = {
  args: {
    chart: 'none',
    icon: (
      <Kpi.Icon>
        <Diamond />
      </Kpi.Icon>
    ),
    actions: (
      <Kpi.Actions>
        <IconButton variant="ghost" size="sm" aria-label="More" icon={<DotsThree />} />
      </Kpi.Actions>
    ),
    footer: (
      <Kpi.Footer>
        <Link href="#report">View report</Link>
      </Kpi.Footer>
    ),
  },
};

const group = [
  <Kpi
    key="Total spending"
    title="Total spending"
    value={128450.5}
    locale="en-US"
    formatOptions={usd}
    minimumFractionDigits={2}
    chart="sparkline"
    chartData={series}
    trend={
      <TrendChip trend="up" size="sm">
        3.3%
      </TrendChip>
    }
    period="vs last month"
  />,
  <Kpi
    key="Cashback"
    title="Cashback"
    value={4210}
    locale="en-US"
    formatOptions={usd}
    minimumFractionDigits={2}
    chart="sparkline"
    chartData={series}
    trend={
      <TrendChip trend="up" size="sm">
        3.3%
      </TrendChip>
    }
    period="vs last month"
  />,
  <Kpi
    key="Saved"
    title="Saved"
    value={15}
    locale="en-US"
    formatOptions={{ style: 'unit', unit: 'percent' }}
    chart="sparkline"
    chartData={byStatus.danger}
    trend={
      <TrendChip trend="down" size="sm">
        3.3%
      </TrendChip>
    }
    period="vs last month"
  />,
];

export const Group: Story = {
  parameters: { layout: 'padded' },
  render: () => (
    <KpiGroup aria-label="Key metrics" className="w-720 max-w-full">
      {group}
    </KpiGroup>
  ),
};

export const GroupVertical: Story = {
  render: () => (
    <KpiGroup orientation="vertical" aria-label="Key metrics">
      {group}
    </KpiGroup>
  ),
};
