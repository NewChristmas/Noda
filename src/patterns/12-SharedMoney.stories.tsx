import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, waitFor } from 'storybook/test';
import { toast } from '../components/Toast/Toast';
import { NewExpense } from './screens/NewExpense';
import { RequestMoney } from './screens/RequestMoney';
import { SharedGroup, tripExpenses } from './screens/SharedGroup';
import { SplitReceipt } from './screens/SplitReceipt';
import type { Expense } from './screens/parts';

const meta = {
  title: 'Patterns/12 Shared money',
  parameters: {
    layout: 'fullscreen',
    docs: {
      story: { inline: false, iframeHeight: 780 },
      description: {
        component:
          'Money between friends. The app does the arithmetic and says who owes whom in words, so nobody has to work out what a minus means.',
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const note = (story: string) => ({ docs: { description: { story } } });

function Flow() {
  const [page, setPage] = useState<'group' | 'expense' | 'receipt'>('group');
  const [expenses, setExpenses] = useState(tripExpenses);
  const add = (expense: Expense) => {
    setExpenses((all) => [expense, ...all]);
    setPage('group');
  };
  if (page === 'expense')
    return <NewExpense onBack={() => setPage('group')} onReceipt={() => setPage('receipt')} onDone={add} />;
  if (page === 'receipt') return <SplitReceipt onBack={() => setPage('expense')} onDone={add} />;
  return <SharedGroup expenses={expenses} onAdd={() => setPage('expense')} />;
}

export const WholeFlow: Story = {
  name: '12.0 · The whole flow',
  parameters: note('A group, a new expense and a receipt, connected: what you add changes who owes whom.'),
  render: () => <Flow />,
};

export const Group: Story = {
  name: '12.1 · Group',
  parameters: note(
    'One number for each friend instead of a list of debts, with the action that fits: remind or pay. The payer’s photo stands by each expense, your share at the end.',
  ),
  render: () => <SharedGroup />,
};

export const AddExpense: Story = {
  name: '12.2 · New expense',
  parameters: note(
    'Equal shares are ready at once. With exact amounts the line under the list says how much is left to split, and the button waits for zero.',
  ),
  render: () => <NewExpense />,
};

export const ByReceipt: Story = {
  name: '12.3 · Split a receipt',
  parameters: note(
    'Choose a person and tick what they had. A shared dish divides by itself, tax and tip follow the dishes. The button says what is still missing.',
  ),
  render: () => <SplitReceipt />,
};

export const Request: Story = {
  name: '12.4 · Request money',
  parameters: note(
    'One screen with its own keypad, so nothing jumps when a keyboard opens. The button repeats the sum, and the last screen gives a link for a friend who does not answer.',
  ),
  render: () => <RequestMoney />,
};

const done = fn();
// Toasts outlive a story: the next one starts without them.
const interaction = {
  tags: ['!dev', '!autodocs'],
  beforeEach: () => {
    done.mockClear();
    return () => toast.clear();
  },
};

export const GroupInteraction: Story = {
  ...interaction,
  render: () => <SharedGroup />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Owes you $35')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Pay Kim' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Pay $22' }));
    await waitFor(() => expect(canvas.getByText('All settled')).toBeVisible(), { timeout: 3000 });
  },
};

export const ExpenseInteraction: Story = {
  ...interaction,
  render: () => <NewExpense onDone={done} />,
  play: async ({ canvas }) => {
    const add = canvas.getByRole('button', { name: 'Add expense' });
    await userEvent.type(canvas.getByRole('textbox', { name: 'Amount' }), '100');
    await userEvent.type(canvas.getByRole('textbox', { name: 'What for' }), 'Taxi');
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Kim Tran' }));
    // 100 does not divide by 3: the parts still add up.
    await expect(canvas.getAllByText('$33.33')).toHaveLength(2);
    await expect(canvas.getByText('$33.34')).toBeVisible();
    await userEvent.click(canvas.getByRole('radio', { name: 'Exact amounts' }));
    await expect(add).toBeDisabled();
    await userEvent.type(canvas.getByRole('textbox', { name: 'Your share' }), '60');
    await userEvent.tab();
    await expect(canvas.getByText('$40 left to split.')).toBeVisible();
    await userEvent.type(canvas.getByRole('textbox', { name: 'Share of Leo Martin' }), '40');
    await userEvent.tab();
    await userEvent.click(add);
    await expect(done).toHaveBeenCalledWith(expect.objectContaining({ title: 'Taxi', shares: { me: 60, leo: 40 } }));
  },
};

export const ReceiptInteraction: Story = {
  ...interaction,
  render: () => <SplitReceipt onDone={done} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: '3 dishes left' })).toBeDisabled();
    await userEvent.click(canvas.getByRole('radio', { name: 'Leo' }));
    for (const name of [/Tomato soup/, /Green salad/, /Bread/])
      await userEvent.click(canvas.getByRole('checkbox', { name }));
    await userEvent.click(canvas.getByRole('button', { name: 'Add to the trip' }));
    const { shares } = done.mock.calls[0][0] as Expense;
    await expect(Math.round(Object.values(shares).reduce((a, b) => a + b, 0) * 100)).toBe(9676);
  },
};

export const RequestInteraction: Story = {
  ...interaction,
  render: () => <RequestMoney />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: '4' }));
    await userEvent.click(canvas.getByRole('button', { name: '5' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Request $45' }));
    await expect(canvas.getByRole('heading', { name: 'You asked Maria for $45' })).toBeVisible();
  },
};
