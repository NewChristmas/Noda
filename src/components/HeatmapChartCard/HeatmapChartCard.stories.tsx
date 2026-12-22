import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { HeatmapChartCard } from './HeatmapChartCard';

const pct: Record<string, number[]> = {
  Mon: [24, 22, 20, 26, 48, 67, 79, 91, 75, 60, 44, 36],
  Tue: [25, 22, 20, 27, 50, 71, 83, 96, 79, 62, 45, 37],
  Wed: [25, 22, 20, 27, 50, 71, 83, 96, 79, 62, 45, 37],
  Thu: [25, 23, 21, 28, 52, 74, 87, 100, 82, 65, 47, 38],
  Fri: [23, 21, 19, 25, 46, 64, 76, 87, 72, 57, 42, 34],
  Sat: [19, 17, 16, 20, 32, 43, 49, 56, 47, 38, 30, 25],
  Sun: [18, 17, 16, 19, 30, 40, 46, 52, 44, 36, 28, 24],
};
const rows = Object.entries(pct).map(([label, v]) => ({ label, values: v.map((p) => Math.round(p * 3.12)) }));
const columns = Array.from({ length: 12 }, (_, i) => String(i * 2).padStart(2, '0'));

const meta = {
  title: 'Charts/Heatmap Chart Card',
  component: HeatmapChartCard,
  args: {
    title: 'Active users',
    headline: '1,892',
    delta: '6.8%',
    ranges: ['Last 7 days', 'Last 30 days'],
    defaultRange: 'Last 7 days',
    rows,
    columns,
    legend: true,
    cellLabel: (r: string, c: string) => `${r} · ${c}:00`,
  },
  argTypes: {
    rows: { control: 'object' },
    columns: { control: 'object' },
    ranges: { control: 'object' },
    legend: { control: 'boolean' },
    active: { control: 'object' },
  },
  parameters: { layout: 'padded', docs: { story: { inline: false, iframeHeight: 420 } } },
} satisfies Meta<typeof HeatmapChartCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { delta: '5.2%' } };
export const Hover: Story = { args: { active: { row: 3, column: 7 } } };
/** Compact preview for the docs hero. */
export const Preview: Story = {
  args: { legend: false },
  render: (args) => <HeatmapChartCard {...args} className="w-392" />,
};
export const NoLegend: Story = { args: { legend: false } };

/** Test-only: arrow keys move the highlighted cell and the header follows. */
export const KeyboardInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.tab(); // Select
    const cell = c.getAllByRole('gridcell')[0];
    cell.focus();
    await userEvent.keyboard('{ArrowRight}{ArrowDown}');
    await expect(c.getByText('Tue · 02:00')).toBeInTheDocument();
  },
};
