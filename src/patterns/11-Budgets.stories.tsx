import type { Meta, StoryObj } from '@storybook/react-vite';
import { parseDate } from '@internationalized/date';
import { expect, screen, userEvent, waitFor } from 'storybook/test';
import { opened } from '../../.storybook/opened';
import { toast } from '../components/Toast/Toast';
import { Bills } from './screens/Bills';
import { Budgets } from './screens/Budgets';
import { Goals } from './screens/Goals';
import { RepeatPayment } from './screens/RepeatPayment';
import { RoundUps } from './screens/RoundUps';
import { Subscriptions } from './screens/Subscriptions';

const meta = {
  title: 'Patterns/11 Budgets and bills',
  parameters: {
    layout: 'fullscreen',
    docs: {
      story: { inline: false, iframeHeight: 780 },
      description: {
        component:
          'Money over a month: plans, savings and payments that come back. Each screen starts with one number that answers its question, and the details follow.',
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const note = (story: string) => ({ docs: { description: { story } } });
// A fixed day, so the dates on the screen don't change.
const today = parseDate('2026-12-20');

export const MonthlyBudgets: Story = {
  name: '11.1 · Budgets',
  parameters: note(
    'What is left comes first, with a sum for a day. A budget that ran out says “$24 over” in words, not only in red. Press a category to change its limit and see the result before saving.',
  ),
  render: () => <Budgets />,
};

export const SavingGoals: Story = {
  name: '11.2 · Goals',
  parameters: note(
    'A ring shows how far the goal is, the words under it say how many months are left. Adding money can be undone, so it asks nothing and shows “Undo”.',
  ),
  render: () => <Goals />,
};

export const Change: Story = {
  name: '11.3 · Round-ups',
  parameters: note(
    'The feature explains itself with today’s purchases: choose another multiplier and every row counts again. Turned off, the settings leave and the savings stay.',
  ),
  render: () => <RoundUps />,
};

export const Recurring: Story = {
  name: '11.4 · Subscriptions',
  parameters: note(
    'In the order of the next payment, with the sum for a year, which small prices hide. A price rise is told before it happens.',
  ),
  render: () => <Subscriptions />,
};

export const BillsToPay: Story = {
  name: '11.5 · Bills',
  parameters: note(
    'Bills that need a hand are above the ones that pay themselves. A payment can’t be undone, so the dialog shows the total and the button repeats it.',
  ),
  render: () => <Bills />,
};

export const Repeat: Story = {
  name: '11.6 · Repeat payment',
  parameters: note(
    'The next three dates are written out, so nobody has to guess what happens after the 31st. The last screen says when the first payment goes.',
  ),
  render: () => <RepeatPayment today={today} />,
};

// Toasts outlive a story: the next one starts without them.
const interaction = { tags: ['!dev', '!autodocs'], beforeEach: () => () => toast.clear() };
const gone = () => waitFor(() => expect(screen.queryByRole('dialog')).toBeNull(), { timeout: 3000 });

export const BudgetsInteraction: Story = {
  ...interaction,
  render: () => <Budgets />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText('$24 over')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: /Eating out/ }));
    await opened('dialog');
    const slider = await screen.findByRole('slider', { name: 'Limit for a month' });
    slider.focus();
    await userEvent.keyboard('{ArrowRight>3/}');
    // The dialog may still be fading in.
    await waitFor(() => expect(screen.getByText('With this limit: $6 left.')).toBeVisible());
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await gone();
    await expect(canvas.getByText('$224 of $230')).toBeVisible();
  },
};

export const GoalsInteraction: Story = {
  ...interaction,
  render: () => <Goals />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Add money to Trip to Japan' }));
    const amount = await screen.findByRole('textbox', { name: 'Amount' });
    await userEvent.type(amount, '5000');
    await expect(screen.getByRole('button', { name: 'Add money' })).toBeDisabled();
    await userEvent.clear(amount);
    await userEvent.click(screen.getByRole('button', { name: '+$200' }));
    await userEvent.click(screen.getByRole('button', { name: 'Add $200' }));
    await gone();
    await expect(canvas.getByText('$2,600 of $4,000')).toBeVisible();
    await userEvent.click(await screen.findByRole('button', { name: 'Undo' }));
    await expect(canvas.getByText('$2,400 of $4,000')).toBeVisible();
  },
};

export const RoundUpsInteraction: Story = {
  ...interaction,
  render: () => <RoundUps />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText('+$1.20')).toBeVisible();
    await userEvent.click(canvas.getByRole('radio', { name: '×10' }));
    await expect(canvas.getByText('+$6.00')).toBeVisible();
    await userEvent.click(canvas.getByRole('switch'));
    await expect(canvas.queryByText('+$6.00')).toBeNull();
  },
};

export const SubscriptionsInteraction: Story = {
  ...interaction,
  render: () => <Subscriptions />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Music Family/ }));
    await userEvent.click(await screen.findByRole('button', { name: 'Stop payments' }));
    await gone();
    await expect(canvas.getByRole('heading', { name: 'Stopped' })).toBeVisible();
    await expect(canvas.queryByText('Music Family will cost more')).toBeNull();
    await userEvent.click(await screen.findByRole('button', { name: 'Undo' }));
    await expect(canvas.queryByRole('heading', { name: 'Stopped' })).toBeNull();
  },
};

export const BillsInteraction: Story = {
  ...interaction,
  render: () => <Bills />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Pay for Water' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Pay $31.40' }));
    await gone();
    await expect(canvas.getByRole('heading', { name: 'Paid' })).toBeVisible();
    await expect(canvas.queryByRole('button', { name: 'Pay for Water' })).toBeNull();
  },
};

export const RepeatInteraction: Story = {
  ...interaction,
  render: () => <RepeatPayment today={today} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radio', { name: 'Month' })).toBeChecked();
    await expect(canvas.getByText('February 1')).toBeVisible();
    await userEvent.click(canvas.getByRole('radio', { name: 'Week' }));
    await expect(canvas.getByText('January 8')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Set up' }));
    await expect(canvas.getByRole('heading', { name: 'It will pay itself' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Done' })).toHaveFocus();
  },
};
