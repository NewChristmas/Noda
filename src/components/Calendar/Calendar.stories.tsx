import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { parseDate, type CalendarDate } from '@internationalized/date';
import { I18nProvider, type DateValue } from 'react-aria-components';
import { Calendar, RangeCalendar } from './Calendar';

const TODAY = parseDate('2026-03-05');

const meta = {
  title: 'Date & Time/Calendar',
  component: Calendar,
  args: {
    today: TODAY,
    defaultFocusedValue: parseDate('2026-03-18'),
    firstDayOfWeek: 'mon',
    numberOfMonths: 1,
    'aria-label': 'Date',
  },
  argTypes: {
    numberOfMonths: { control: { type: 'number', min: 1, max: 3 } },
    firstDayOfWeek: { control: 'inline-radio', options: ['sun', 'mon'] },
    today: { control: false },
    value: { control: false },
    defaultValue: { control: false },
    focusedValue: { control: false },
    defaultFocusedValue: { control: false },
  },
  decorators: [
    (Story) => (
      <I18nProvider locale="en-US">
        <Story />
      </I18nProvider>
    ),
  ],
} satisfies Meta<typeof Calendar>;
export default meta;

// Shared Calendar args minus the single-date value props, for RangeCalendar stories.
const rangeArgs = ({ value: _v, defaultValue: _d, onChange: _c, ...rest }: React.ComponentProps<typeof Calendar>) =>
  rest as Omit<React.ComponentProps<typeof RangeCalendar>, 'value' | 'defaultValue' | 'onChange'>;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { defaultValue: parseDate('2026-03-14') } };

export const Single: Story = {
  render: (args) => {
    const [v, setV] = useState<DateValue | null>(parseDate('2026-03-14'));
    return <Calendar {...args} value={v} onChange={setV} />;
  },
};

/** Test-only: runs the interaction of Single; hidden from the sidebar and docs. */
export const SingleInteraction: Story = {
  ...Single,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: /Wednesday, March 18, 2026/ }));
    await expect(c.getByRole('gridcell', { selected: true })).toHaveTextContent('18');
  },
};

export const Range: Story = {
  render: (args) => (
    <RangeCalendar
      {...rangeArgs(args)}
      defaultValue={{ start: parseDate('2026-03-10'), end: parseDate('2026-03-17') }}
    />
  ),
};

export const TwoMonths: Story = {
  render: (args) => (
    <RangeCalendar
      {...rangeArgs(args)}
      numberOfMonths={2}
      defaultValue={{ start: parseDate('2026-03-26'), end: parseDate('2026-04-04') }}
    />
  ),
};

/** Test-only: a month with fewer weeks keeps its row height next to a longer one; hidden from the sidebar and docs. */
export const TwoMonthsRows: Story = {
  ...TwoMonths,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    // From Monday, March 2026 takes six weeks and April five.
    const heights = canvas
      .getAllByRole('grid')
      .map((grid) =>
        [...grid.querySelectorAll('tbody tr')].map((row) => Math.round(row.getBoundingClientRect().height)),
      );
    await expect(heights.map((rows) => rows.length)).toEqual([6, 5]);
    await expect(new Set(heights.flat()).size).toBe(1);
  },
};

export const UnavailableDates: Story = {
  args: { minValue: parseDate('2026-03-03'), maxValue: parseDate('2026-03-27'), defaultValue: parseDate('2026-03-14') },
  render: (args) => (
    <Calendar
      {...args}
      isDateUnavailable={(d) => d.compare(parseDate('2026-03-11')) >= 0 && d.compare(parseDate('2026-03-13')) <= 0}
    />
  ),
};

export const SundayStart: Story = { args: { firstDayOfWeek: 'sun', defaultValue: parseDate('2026-03-14') } };

/** The locale sets the first day of the week: Monday in the United Kingdom, Sunday in the United States. */
export const BritishLocale: Story = {
  render: (args) => (
    <I18nProvider locale="en-GB">
      <Calendar {...args} firstDayOfWeek={undefined} defaultValue={parseDate('2026-03-14')} />
    </I18nProvider>
  ),
};

export const Disabled: Story = { args: { isDisabled: true, defaultValue: parseDate('2026-03-14') } };

export const RangeController: Story = {
  render: (args) => {
    const [v, setV] = useState<{ start: CalendarDate; end: CalendarDate } | null>(null);
    return <RangeCalendar {...rangeArgs(args)} value={v} onChange={setV} />;
  },
};
