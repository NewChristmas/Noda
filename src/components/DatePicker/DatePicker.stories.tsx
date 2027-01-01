import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { parseDate } from '@internationalized/date';
import { I18nProvider } from 'react-aria-components';
import { opened } from '../../../.storybook/opened';
import { DatePicker, DateRangePicker } from './DatePicker';

const TODAY = parseDate('2026-03-05');

const meta = {
  title: 'Date & Time/Date Picker',
  component: DatePicker,
  args: {
    label: 'Date of payment',
    size: 'md',
    variant: 'outline',
    today: TODAY,
    firstDayOfWeek: 'mon',
    defaultValue: parseDate('2026-03-14'),
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['outline', 'filled', 'underlined'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    today: { control: false },
    value: { control: false },
    defaultValue: { control: false },
  },
  decorators: [
    (Story) => (
      <I18nProvider locale="en-US">
        <div className="min-h-420 w-280">
          <Story />
        </div>
      </I18nProvider>
    ),
  ],
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
} satisfies Meta<typeof DatePicker>;
export default meta;
type Story = StoryObj<typeof meta>;

const period = { start: parseDate('2026-03-10'), end: parseDate('2026-03-17') };
type RangeStory = StoryObj<typeof DateRangePicker>;
const range = (args: Partial<React.ComponentProps<typeof DateRangePicker>> = {}): RangeStory => ({
  args: { label: 'Period', today: TODAY, firstDayOfWeek: 'mon', defaultValue: period, ...args } as RangeStory['args'],
  render: (a) => <DateRangePicker {...a} />,
});

export const Playground: Story = { args: { defaultOpen: false } };
export const Open: Story = { args: { defaultOpen: true } };
export const Small: Story = { args: { size: 'sm', defaultOpen: true } };
export const Large: Story = { args: { size: 'lg', defaultOpen: true } };
export const Filled: Story = { args: { variant: 'filled' } };
export const Disabled: Story = { args: { isDisabled: true } };
export const Invalid: Story = { args: { isInvalid: true, errorMessage: 'Payments are not accepted on weekends' } };
export const UnavailableDates: Story = {
  args: {
    defaultOpen: true,
    description: 'Weekends are not available',
    isDateUnavailable: (d) => d.toDate('UTC').getUTCDay() % 6 === 0,
  },
};
export const Range: RangeStory = range();
export const RangeOpen: RangeStory = {
  ...range({ defaultOpen: true }),
  parameters: { docs: { story: { inline: false, iframeHeight: 560 } } },
};
export const RangeLarge: RangeStory = {
  ...range({ defaultOpen: true, size: 'lg' }),
  parameters: { docs: { story: { inline: false, iframeHeight: 620 } } },
};

const day = (name: RegExp) => screen.findByRole('button', { name });
const startDay = (c: HTMLElement) =>
  within(c)
    .getAllByRole('spinbutton')
    .find((e) => /day/i.test(e.getAttribute('aria-label') ?? ''))!;

export const RangeApplyAndCancel: RangeStory = {
  tags: ['!dev', '!autodocs'],
  ...range(),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const before = startDay(canvasElement).textContent;
    // Cancel discards the draft.
    await userEvent.click(await c.findByRole('button', { name: /choose date/i }));
    await userEvent.click(await day(/March 2, 2026/));
    await userEvent.click(await day(/March 4, 2026/));
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await expect(startDay(canvasElement).textContent).toBe(before);
    // Apply commits it.
    await userEvent.click(await c.findByRole('button', { name: /choose date/i }));
    await userEvent.click(await day(/March 2, 2026/));
    await userEvent.click(await day(/March 4, 2026/));
    await userEvent.click(await screen.findByRole('button', { name: 'Apply' }));
    await waitFor(() => expect(startDay(canvasElement).textContent).toBe('02'));
  },
};

/** Below 768 px the calendar opens in a bottom sheet instead of the popover. */
export const MobileSheet: Story = {
  args: { defaultOpen: true },
  parameters: {
    layout: 'fullscreen',
    viewport: { defaultViewport: 'mobile1' },
    docs: { story: { inline: false, iframeHeight: 640 } },
  },
};
export const MobileRangeSheet: RangeStory = {
  ...range({ defaultOpen: true }),
  parameters: {
    layout: 'fullscreen',
    viewport: { defaultViewport: 'mobile1' },
    docs: { story: { inline: false, iframeHeight: 640 } },
  },
};

export const PointerOpenKeepsFieldFocus: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const button = await c.findByRole('button', { name: /choose date/i });
    await userEvent.click(button);
    await opened('dialog');
    await waitFor(() => expect(document.activeElement?.getAttribute('role')).toBe('spinbutton'));
    // Alt+ArrowDown moves a keyboard user from the field into the calendar.
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
    const march14 = await day(/March 14, 2026/);
    await waitFor(() => expect(document.activeElement).toBe(march14));
    // Pressing the trigger of an open picker closes it.
    await userEvent.click(button);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    // Esc in the field closes it.
    await userEvent.click(button);
    await opened('dialog');
    // The picker listens for Esc from the moment it moves the focus into the field, not from the first render.
    await waitFor(() => expect(document.activeElement?.getAttribute('role')).toBe('spinbutton'));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  },
};
