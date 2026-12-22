import type { Meta, StoryObj } from '@storybook/react-vite';
import { parseDate } from '@internationalized/date';
import { I18nProvider } from 'react-aria-components';
import { DateRangeField } from './DateRangeField';

const meta = {
  title: 'Date & Time/Date Range Field',
  component: DateRangeField,
  args: { label: 'Period', size: 'md', variant: 'outline', description: 'Format mm/dd/yyyy – mm/dd/yyyy' },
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
        <div className="w-360">
          <Story />
        </div>
      </I18nProvider>
    ),
  ],
} satisfies Meta<typeof DateRangeField>;
export default meta;
type Story = StoryObj<typeof meta>;

const value = { start: parseDate('2026-03-10'), end: parseDate('2026-03-17') };

export const Playground: Story = { args: { defaultValue: value } };
export const Empty: Story = {};
export const Filled: Story = { args: { variant: 'filled', defaultValue: value } };
export const Underlined: Story = { args: { variant: 'underlined', defaultValue: value } };
export const Small: Story = { args: { size: 'sm', defaultValue: value } };
export const Large: Story = { args: { size: 'lg', defaultValue: value } };
export const Required: Story = { args: { isRequired: true, defaultValue: value } };
export const Disabled: Story = { args: { isDisabled: true, defaultValue: value } };
export const Invalid: Story = {
  args: {
    isInvalid: true,
    errorMessage: 'End date must be after the start',
    defaultValue: { start: parseDate('2026-03-17'), end: parseDate('2026-03-10') },
  },
};
