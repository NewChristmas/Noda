import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { NumberTicker } from './NumberTicker';

const meta = {
  title: 'Animation/Number Ticker',
  component: NumberTicker,
  args: {
    value: 12480,
    locale: 'en-US',
    format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 },
    duration: 900,
    delay: 0,
  },
  argTypes: {
    locale: { control: 'select', options: ['en-US', 'ru-RU', 'de-DE'] },
    format: { control: 'object' },
  },
} satisfies Meta<typeof NumberTicker>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <span className="font-heading text-h2 text-primary">
      <NumberTicker {...args} />
    </span>
  ),
};

/** Number, currency and percent. */
export const Formats: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-48 font-heading text-h2 text-primary">
      <NumberTicker value={12480} locale="en-US" />
      <NumberTicker
        value={12480}
        locale="en-US"
        format={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
      />
      <NumberTicker
        value={0.248}
        locale="en-US"
        format={{ style: 'percent', minimumFractionDigits: 1, signDisplay: 'always' }}
      />
    </div>
  ),
};

/** The number rolls up when it grows and down when it shrinks. */
export const LiveValue: Story = {
  render: function Render() {
    const [value, setValue] = useState(9950);
    return (
      <div className="flex flex-col items-start gap-16">
        <span className="font-heading text-h1 text-primary">
          <NumberTicker value={value} locale="en-US" />
        </span>
        <div className="flex gap-8">
          <Button size="sm" variant="secondary" onPress={() => setValue((v) => v + 75)}>
            Add 75
          </Button>
          <Button size="sm" variant="secondary" onPress={() => setValue((v) => Math.max(0, v - 75))}>
            Take 75
          </Button>
        </div>
      </div>
    );
  },
};

/** `delay` starts several numbers one after another. */
export const Staggered: Story = {
  render: () => (
    <div className="flex flex-wrap gap-48">
      {[
        { label: 'Customers', value: 48200 },
        { label: 'Countries', value: 36 },
        { label: 'Payments a day', value: 1250000 },
      ].map(({ label, value }, i) => (
        <div key={label} className="flex flex-col gap-4">
          <span className="font-heading text-h2 text-primary">
            <NumberTicker value={value} locale="en-US" delay={i * 150} />
          </span>
          <span className="text-p2 text-secondary">{label}</span>
        </div>
      ))}
    </div>
  ),
};

/** The digits a person sees: the row of every strip that is inside its window. */
const shown = (root: HTMLElement) =>
  [...root.querySelectorAll<HTMLElement>('[data-digit]')]
    .map((strip) => {
      const top = strip.parentElement?.getBoundingClientRect().top ?? 0;
      return [...strip.children].find((row) => Math.abs(row.getBoundingClientRect().top - top) < 1)?.textContent;
    })
    .join('');

export const RollInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  render: LiveValue.render,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await waitFor(() => expect(shown(canvasElement)).toBe('9950'), { timeout: 3000 });
    await userEvent.click(c.getByRole('button', { name: 'Add 75' }));
    // Screen readers get the final number at once, the digits arrive later.
    await expect(c.getByText('10,025')).toHaveAttribute('aria-live', 'polite');
    await waitFor(() => expect(shown(canvasElement)).toBe('10025'), { timeout: 3000 });
    // Two quick changes: the second roll takes over from the first one.
    await userEvent.click(c.getByRole('button', { name: 'Take 75' }));
    await userEvent.click(c.getByRole('button', { name: 'Take 75' }));
    await waitFor(() => expect(shown(canvasElement)).toBe('9875'), { timeout: 3000 });
  },
};

export const OffScreenInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="h-[300px] overflow-y-auto" data-testid="scroller" tabIndex={0} role="region" aria-label="Numbers">
      <div className="h-[600px]" />
      <NumberTicker value={48} locale="en-US" className="font-heading text-h2 text-primary" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Waits at zero until it is on screen, then counts in.
    await new Promise((r) => setTimeout(r, 1200));
    await expect(shown(canvasElement)).toBe('00');
    within(canvasElement).getByTestId('scroller').scrollTo(0, 1000);
    await waitFor(() => expect(shown(canvasElement)).toBe('48'), { timeout: 3000 });
  },
};
