import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { MostActiveDaysCard, type DayRings } from './MostActiveDaysCard';

// July 1 to 10 have data, the rest are empty.
const rings: DayRings[] = [
  [0.9, 0.7, 0.6],
  [0.8, 0.9, 0.5],
  [0.7, 0.6, 0.8],
  [0.95, 0.8, 0.7],
  [0.6, 0.9, 0.9],
  [0.85, 0.5, 0.6],
  [0.9, 0.8, 0.4],
  [1, 0.9, 0.9],
  [0.8, 0.7, 0.9],
  [0.75, 0.4, 0.3],
];
const data = Object.fromEntries(rings.map((r, i) => [`2026-07-${String(i + 1).padStart(2, '0')}`, r]));

const meta = {
  title: 'Charts/Most Active Days Card',
  component: MostActiveDaysCard,
  args: { headline: '32,459', unit: 'total steps', defaultMonth: '2026-07', monthNav: true, data },
  argTypes: { data: { control: 'object' }, selectedDate: { control: 'text' } },
  decorators: [
    (Story) => (
      <div className="w-352 max-w-full">
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { story: { inline: false, iframeHeight: 520 } } },
} satisfies Meta<typeof MostActiveDaysCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Selected: Story = { args: { defaultSelectedDate: '2026-07-10' } };
export const NoMonthNav: Story = { args: { monthNav: false } };

export const SelectDay: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const day = c.getByRole('radio', { name: /^July 3:/ });
    await userEvent.click(day);
    await expect(day).toBeChecked();
    await userEvent.click(c.getByRole('button', { name: 'Next month' }));
    await expect(c.getByText('August')).toBeInTheDocument();
  },
};
