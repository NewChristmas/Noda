import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Time } from '@internationalized/date';
import { I18nProvider } from 'react-aria-components';
import { TimePicker } from './TimePicker';

const meta = {
  title: 'Date & Time/Time Picker',
  component: TimePicker,
  args: { label: 'Delivery time', size: 'md', variant: 'outline', minuteStep: 5 },
  argTypes: {
    variant: { control: 'inline-radio', options: ['outline', 'filled', 'underlined'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    minuteStep: { control: 'inline-radio', options: [5, 15, 30] },
    value: { control: false },
    defaultValue: { control: false },
  },
  decorators: [
    (Story) => (
      <I18nProvider locale="en-US">
        <div className="min-h-360 w-160">
          <Story />
        </div>
      </I18nProvider>
    ),
  ],
  parameters: { docs: { story: { inline: false, iframeHeight: 420 } } },
} satisfies Meta<typeof TimePicker>;
export default meta;
type Story = StoryObj<typeof meta>;

const value = new Time(14, 30);

export const Playground: Story = { args: { defaultValue: value } };
export const Open: Story = { args: { defaultOpen: true, defaultValue: value, disabledHours: [10] } };
export const Closed: Story = { args: { defaultValue: value } };
export const Small: Story = { args: { size: 'sm', defaultOpen: true, defaultValue: value } };
export const Large: Story = { args: { size: 'lg', defaultOpen: true, defaultValue: value } };
export const Filled: Story = { args: { variant: 'filled', defaultValue: value } };
export const QuarterHours: Story = { args: { minuteStep: 15, defaultOpen: true, defaultValue: new Time(9, 45) } };
export const Disabled: Story = { args: { isDisabled: true, defaultValue: value } };
export const Invalid: Story = {
  args: { isInvalid: true, errorMessage: 'Choose a time between 09:00 and 18:00', defaultValue: new Time(21, 0) },
};
export const Controlled: Story = {
  render: (args) => {
    const [t, setT] = useState<Time | null>(new Time(9, 0));
    return (
      <TimePicker
        {...args}
        value={t}
        onChange={setT}
        description={t ? `Selected ${t.toString().slice(0, 5)}` : 'Nothing selected'}
      />
    );
  },
};
