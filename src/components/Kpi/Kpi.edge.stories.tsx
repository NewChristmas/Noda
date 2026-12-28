import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Kpi, KpiGroup } from './Kpi';

const meta = { title: 'Data Display/KPI', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Kpi title={long.label} value={0} chart="sparkline" chartData={[0, 0, 0]} />
      <Kpi
        title="One point"
        value={-987654321.99}
        chart="sparkline"
        chartData={[5]}
        locale="ru-RU"
        formatOptions={{ style: 'currency', currency: 'RUB' }}
        minimumFractionDigits={2}
        period={long.label}
      />
      <Kpi title="Progress 0" value={0} chart="progress" progressValue={0} />
      <Kpi title="Progress 100" value={100} chart="progress" progressValue={100} />
      <KpiGroup aria-label="Turns vertical">
        <Kpi title="Total spending" value={128450.5} />
        <Kpi title={long.label} value={-987654321} />
      </KpiGroup>
    </Edge>
  ),
};
