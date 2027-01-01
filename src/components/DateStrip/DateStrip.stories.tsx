import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { parseDate, type CalendarDate } from '@internationalized/date';
import { I18nProvider, type DateValue } from 'react-aria-components';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Payments } from '../../../.storybook/payments';
import { Phone } from '../../../.storybook/phone';
import { Button } from '../Button/Button';
import { DateStrip } from './DateStrip';

const TODAY = parseDate('2026-03-12');

const meta = {
  title: 'Date & Time/Date Strip',
  component: DateStrip,
  args: { today: TODAY, defaultValue: parseDate('2026-03-10'), firstDayOfWeek: 'mon', 'aria-label': 'Date' },
  argTypes: {
    days: { control: { type: 'number', min: 1, max: 7 } },
    firstDayOfWeek: { control: 'inline-radio', options: ['sun', 'mon'] },
    getDayDetail: { control: false },
    today: { control: false },
    value: { control: false },
    defaultValue: { control: false },
    focusedValue: { control: false },
    defaultFocusedValue: { control: false },
  },
  decorators: [
    (Story) => (
      <I18nProvider locale="en-US">
        <div className="w-full max-w-400">
          <Story />
        </div>
      </I18nProvider>
    ),
  ],
} satisfies Meta<typeof DateStrip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const delivery = (date: CalendarDate) => (date.day % 7 === 0 ? 'Free' : date.day % 3 === 0 ? '$9' : '$5');

/** The row starts from the first day one can choose, and every day has its price. */
export const Prices: Story = {
  args: {
    'aria-label': 'Delivery day',
    days: 5,
    minValue: TODAY,
    maxValue: TODAY.add({ days: 13 }),
    defaultValue: TODAY.add({ days: 1 }),
    getDayDetail: delivery,
  },
};

/** Days without free time can't be chosen. */
export const UnavailableDays: Story = {
  args: {
    'aria-label': 'Day of the visit',
    minValue: TODAY,
    defaultValue: parseDate('2026-03-13'),
    isDateUnavailable: (date: DateValue) => date.day % 7 === 0 || date.day % 7 === 1,
  },
};

const spent: Record<number, string> = { 9: '$18', 10: '$54', 11: '$124', 12: '$54' };

/** A history of payments: the strip ends today. */
export const History: Story = {
  args: {
    'aria-label': 'Day of the payments',
    maxValue: TODAY,
    defaultValue: TODAY,
    getDayDetail: (date: CalendarDate) => (date.compare(TODAY) > 0 ? undefined : (spent[date.day] ?? '$32')),
  },
  render: (args) => (
    <Phone label="Payments">
      <div className="flex flex-col gap-24 px-16 pt-16">
        <h1 className="px-8 text-h4 font-semibold">Payments</h1>
        <DateStrip {...args} />
        <Payments />
      </div>
    </Phone>
  ),
};

/** The app changes the day: the strip goes to it by itself. */
export const Controlled: Story = {
  render: ({ defaultValue: _, ...args }) => {
    const [day, setDay] = useState<DateValue | null>(parseDate('2026-03-31'));
    return (
      <div className="flex flex-col items-start gap-16">
        <DateStrip {...args} value={day} onChange={setDay} />
        <Button variant="secondary" size="sm" onPress={() => setDay(TODAY)}>
          Today
        </Button>
      </div>
    );
  },
};

const day = (root: HTMLElement, name: RegExp) => within(root).getByRole('button', { name });
const title = (root: HTMLElement) => root.querySelector('[class*=text-p1]')!.textContent;

/** Test-only: a press, the keyboard and the arrows; hidden from the sidebar and docs. */
export const PickingInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn(), getDayDetail: delivery },
  play: async ({ canvasElement, canvas, args }) => {
    await userEvent.click(day(canvasElement, /March 13, 2026/));
    await expect(args.onChange).toHaveBeenCalledTimes(1);
    await expect(canvas.getByRole('gridcell', { selected: true })).toHaveTextContent('13');
    await expect(day(canvasElement, /March 13, 2026/)).toHaveAccessibleDescription('$5');

    // From Friday to Monday of the next week.
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');
    await waitFor(() => expect(day(canvasElement, /March 16, 2026/)).toHaveFocus());
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('gridcell', { selected: true })).toHaveTextContent('16');

    // Only the arrows in the header: the calendar has one more hidden button for screen readers.
    const next = canvas.getAllByRole('button', { name: 'Next days' })[0]!;
    await userEvent.click(next);
    await userEvent.click(next);
    await expect(title(canvasElement)).toBe('Mar – Apr 2026');
    await expect(canvas.queryByRole('gridcell', { selected: true })).toBeNull();
    await expect(args.onChange).toHaveBeenCalledTimes(2);
  },
};

/** Test-only: a limited strip stops at its ends and always shows a full row; hidden from the sidebar and docs. */
export const LimitsInteraction: Story = {
  ...Prices,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const numbers = () => canvas.getAllByRole('gridcell').map((cell) => cell.textContent!.match(/\d+/)![0]);
    const next = canvas.getAllByRole('button', { name: 'Next days' })[0]!;
    const previous = canvas.getByRole('button', { name: 'Previous days' });
    await expect(numbers()).toEqual(['12', '13', '14', '15', '16']);
    await expect(previous).toBeDisabled();
    await userEvent.click(next);
    await userEvent.click(next);
    await expect(numbers()).toEqual(['21', '22', '23', '24', '25']);
    await expect(next).toBeDisabled();
  },
};

/** Test-only: the strip goes to the day the app sets; hidden from the sidebar and docs. */
export const ControlledInteraction: Story = {
  ...Controlled,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement, canvas }) => {
    await expect(title(canvasElement)).toBe('Mar – Apr 2026');
    await userEvent.click(canvas.getByRole('button', { name: 'Today' }));
    await waitFor(() => expect(title(canvasElement)).toBe('March 2026'));
    const picked = canvas.getByRole('gridcell', { selected: true });
    await expect(picked).toHaveTextContent('12');
    // The page brings the mark: on its own it would fly over days it has nothing to do with.
    await expect(picked.querySelector('.bg-accent')!.getAnimations()).toEqual([]);
  },
};
