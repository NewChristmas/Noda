import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '../Button/Button';
import { NumberValue, type NumberValueSize } from './NumberValue';

const meta = {
  title: 'Data Display/Number Value',
  component: NumberValue,
  args: {
    value: 128450.5,
    size: 'md',
    locale: 'en-US',
    minimumFractionDigits: 2,
    signDisplay: 'auto',
    formatOptions: { style: 'currency', currency: 'USD' },
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'xl'] },
    locale: { control: 'select', options: ['en-US', 'ru-RU', 'de-DE'] },
    signDisplay: { control: 'select', options: ['auto', 'always', 'exceptZero', 'never', 'negative'] },
    formatOptions: { control: 'object' },
  },
} satisfies Meta<typeof NumberValue>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col items-start gap-12">
      {(['sm', 'md', 'lg', 'xl'] as NumberValueSize[]).map((size) => (
        <NumberValue key={size} {...args} size={size} />
      ))}
    </div>
  ),
};

export const Currency: Story = { args: { locale: 'ru-RU', formatOptions: { style: 'currency', currency: 'RUB' } } };
export const Percent: Story = {
  args: { value: 0.424, minimumFractionDigits: 1, formatOptions: { style: 'percent' }, signDisplay: 'always' },
};
export const Compact: Story = {
  args: { value: 98400, minimumFractionDigits: undefined, formatOptions: { notation: 'compact' } },
};
export const Unit: Story = {
  args: { value: 42, minimumFractionDigits: undefined, formatOptions: { style: 'unit', unit: 'kilometer-per-hour' } },
};

/** Digits roll to the new value; digits that appear rise in. */
export const Animated: Story = {
  render: function Render() {
    const [value, setValue] = useState(1250.5);
    return (
      <div className="flex flex-col items-start gap-16">
        <NumberValue
          value={value}
          size="xl"
          animated
          locale="en-US"
          formatOptions={{ style: 'currency', currency: 'USD' }}
          minimumFractionDigits={2}
        />
        <div className="flex gap-8">
          <Button
            size="sm"
            variant="secondary"
            onPress={() => setValue((v) => Math.round((v + Math.random() * 900) * 100) / 100)}
          >
            Add
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onPress={() => setValue((v) => Math.max(0, Math.round((v - Math.random() * 900) * 100) / 100))}
          >
            Spend
          </Button>
        </div>
      </div>
    );
  },
};
