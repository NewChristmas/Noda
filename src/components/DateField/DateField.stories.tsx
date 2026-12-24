import type { Meta, StoryObj } from '@storybook/react-vite';
import { parseDate } from '@internationalized/date';
import { I18nProvider } from 'react-aria-components';
import { DateField } from './DateField';
import { expect, userEvent, within } from 'storybook/test';

const meta = {
  title: 'Date & Time/Date Field',
  component: DateField,
  args: { label: 'Date of birth', size: 'md', variant: 'outline', description: 'Format mm/dd/yyyy' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['outline', 'filled', 'underlined'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    endContent: { control: false },
    value: { control: false },
    defaultValue: { control: false },
  },
  decorators: [
    (Story) => (
      <I18nProvider locale="en-US">
        <div className="w-240">
          <Story />
        </div>
      </I18nProvider>
    ),
  ],
} satisfies Meta<typeof DateField>;
export default meta;
type Story = StoryObj<typeof meta>;

const value = parseDate('2026-03-14');

export const Playground: Story = { args: { defaultValue: value } };
export const Empty: Story = {};
export const Filled: Story = { args: { variant: 'filled', defaultValue: value } };
export const Underlined: Story = { args: { variant: 'underlined', defaultValue: value } };
export const Small: Story = { args: { size: 'sm', defaultValue: value } };
export const Large: Story = { args: { size: 'lg', defaultValue: value } };
export const Required: Story = { args: { isRequired: true, defaultValue: value } };
export const Disabled: Story = { args: { isDisabled: true, defaultValue: value } };
export const Invalid: Story = {
  args: { isInvalid: true, errorMessage: 'Enter a past date', defaultValue: parseDate('2030-01-01') },
};
export const MaxValue: Story = {
  args: {
    maxValue: parseDate('2026-12-31'),
    defaultValue: parseDate('2027-01-05'),
    errorMessage: 'Enter a date in 2026 or earlier',
  },
};
export const NoIcon: Story = { args: { endContent: null, defaultValue: value } };

export const DateFieldInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const [month, day, year] = c.getAllByRole('spinbutton');
    await userEvent.click(month);
    await userEvent.keyboard('04152024');
    await expect(month).toHaveAttribute('aria-valuenow', '4');
    await expect(day).toHaveAttribute('aria-valuenow', '15');
    await expect(year).toHaveAttribute('aria-valuenow', '2024');
    await userEvent.click(day);
    await userEvent.keyboard('{ArrowUp}');
    await expect(day).toHaveAttribute('aria-valuenow', '16');
  },
};

/** The first segment, and only it, reads the helper text aloud. */
export const DescriptionInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { description: 'As in your passport' },
  play: async ({ canvas }) => {
    const [first, ...others] = canvas.getAllByRole('spinbutton');
    await expect(first).toHaveAccessibleDescription(/As in your passport/);
    for (const segment of others) await expect(segment).not.toHaveAttribute('aria-describedby');
  },
};
