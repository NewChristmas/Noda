import type { Meta, StoryObj } from '@storybook/react-vite';
import { Time } from '@internationalized/date';
import { I18nProvider } from 'react-aria-components';
import { TimeField } from './TimeField';
import { expect, userEvent, within } from 'storybook/test';

const meta = {
  title: 'Date & Time/Time Field',
  component: TimeField,
  args: { label: 'Delivery time', size: 'md', variant: 'outline', hourCycle: 24, description: 'Format hh:mm' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['outline', 'filled', 'underlined'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    hourCycle: { control: 'inline-radio', options: [12, 24] },
    granularity: { control: 'inline-radio', options: ['hour', 'minute', 'second'] },
    endContent: { control: false },
    value: { control: false },
    defaultValue: { control: false },
  },
  decorators: [
    (Story) => (
      <I18nProvider locale="en-US">
        <div className="w-240 max-w-full">
          <Story />
        </div>
      </I18nProvider>
    ),
  ],
} satisfies Meta<typeof TimeField>;
export default meta;
type Story = StoryObj<typeof meta>;

const value = new Time(14, 30);

export const Playground: Story = { args: { defaultValue: value } };
export const Empty: Story = {};
export const Filled: Story = { args: { variant: 'filled', defaultValue: value } };
export const Underlined: Story = { args: { variant: 'underlined', defaultValue: value } };
export const Small: Story = { args: { size: 'sm', defaultValue: value } };
export const Large: Story = { args: { size: 'lg', defaultValue: value } };
export const TwelveHour: Story = { args: { hourCycle: 12, defaultValue: value } };
export const Seconds: Story = { args: { granularity: 'second', defaultValue: new Time(14, 30, 15) } };
export const Required: Story = { args: { isRequired: true, defaultValue: value } };
export const Disabled: Story = { args: { isDisabled: true, defaultValue: value } };
export const Invalid: Story = {
  args: { isInvalid: true, errorMessage: 'We deliver from 09:00 to 18:00', defaultValue: new Time(21, 0) },
};

export const TimeFieldInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const [hour, minute] = within(canvasElement).getAllByRole('spinbutton');
    await userEvent.click(hour);
    await userEvent.keyboard('1430');
    await expect(hour).toHaveAttribute('aria-valuenow', '14');
    await expect(minute).toHaveAttribute('aria-valuenow', '30');
  },
};
