import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { NotEnoughMoney } from './screens/NotEnoughMoney';
import { Overview } from './screens/Overview';
import { WasItYou } from './screens/WasItYou';

const meta = {
  title: 'Patterns/13 Account states',
  parameters: {
    layout: 'fullscreen',
    docs: {
      story: { inline: false, iframeHeight: 780 },
      description: {
        component:
          'The screens for the days when something is missing: data, money, a connection or trust. Each one says what still works and offers a way on. The rules for one card are in section 5.',
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const note = (story: string) => ({ docs: { description: { story } } });

export const Loading: Story = {
  name: '13.1 · Loading',
  parameters: note(
    'The same home screen before the data comes. Titles, actions and tabs already work, and the grey shapes are as tall as the rows they stand for, so nothing jumps.',
  ),
  render: () => <Overview state="loading" />,
};

export const FirstDay: Story = {
  name: '13.2 · First day',
  parameters: note(
    'A new account is not an empty one: two steps out of four are already done. Actions that need money wait for it.',
  ),
  render: () => <Overview state="new" />,
};

export const NoConnection: Story = {
  name: '13.3 · No connection',
  parameters: note(
    'The last data stays and says how old it is. A transfer waits for the connection and can be cancelled. Only an exchange is off, because its rate would be old.',
  ),
  render: () => <Overview state="offline" />,
};

export const Short: Story = {
  name: '13.4 · Not enough money',
  parameters: note(
    'Says how much is missing, not “Error”, and offers two ways to send the money anyway. The button repeats the choice.',
  ),
  render: () => <NotEnoughMoney />,
};

export const Suspicious: Story = {
  name: '13.5 · Was it you?',
  parameters: note(
    'The payment is paused, so the first thing it says is that the money is safe. Two plain answers, and “No” blocks the card at once.',
  ),
  render: () => <WasItYou />,
};

const interaction = { tags: ['!dev', '!autodocs'] };

/** Nothing moves when the data arrives. */
export const LoadingInteraction: Story = {
  ...interaction,
  render: function Render() {
    const [state, setState] = useState<'loading' | 'ready'>('loading');
    return (
      <div onKeyDown={(e) => e.key === 'F2' && setState('ready')}>
        <Overview state={state} />
      </div>
    );
  },
  play: async ({ canvas, canvasElement }) => {
    const tops = () =>
      [...canvasElement.querySelectorAll('h1, h2, [role=group], li')].map((el) =>
        Math.round(el.getBoundingClientRect().top),
      );
    const before = tops();
    canvas.getByRole('button', { name: 'Add' }).focus();
    await userEvent.keyboard('{F2}');
    await expect(await canvas.findByText('Green Market')).toBeVisible();
    await expect(tops()).toEqual(before);
  },
};

export const NoConnectionInteraction: Story = {
  ...interaction,
  render: () => <Overview state="offline" />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByText('Try now'));
    await expect(canvas.getByText('Connecting…')).toBeVisible();
    await waitFor(() => expect(canvas.getByText('Try now')).toBeVisible(), { timeout: 3000 });
    await userEvent.click(canvas.getByRole('button', { name: 'Cancel $25 to Leo Martin' }));
    await expect(canvas.queryByText('Leo Martin')).toBeNull();
  },
};

export const ShortInteraction: Story = {
  ...interaction,
  render: () => <NotEnoughMoney />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Add $65 and send' })).toBeEnabled();
    await userEvent.click(canvas.getByRole('radio', { name: /Send \$185 now/ }));
    await expect(canvas.getByRole('button', { name: 'Send $185' })).toBeEnabled();
    const amount = canvas.getByRole('textbox', { name: 'Amount' });
    await userEvent.clear(amount);
    await userEvent.type(amount, '9000');
    await expect(canvas.getByRole('radio', { name: /from Savings/ })).toBeDisabled();
    await userEvent.clear(amount);
    await userEvent.type(amount, '100');
    await expect(canvas.queryByRole('radiogroup')).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Send $100' }));
    await expect(canvas.getByRole('heading', { name: '$100 sent to Maria' })).toBeVisible();
  },
};

export const SuspiciousInteraction: Story = {
  ...interaction,
  render: () => <WasItYou />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'No, block the card' }));
    await expect(await canvas.findByRole('heading', { name: 'The card is blocked' }, { timeout: 3000 })).toBeVisible();
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Done' })).toHaveFocus());
  },
};
