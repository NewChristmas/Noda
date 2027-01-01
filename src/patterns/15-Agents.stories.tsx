import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import { toast } from '../components/Toast/Toast';
import { AgentTasks } from './screens/AgentTasks';

const meta = {
  title: 'Patterns/15 Agents',
  parameters: {
    layout: 'fullscreen',
    docs: {
      story: { inline: false, iframeHeight: 780 },
      description: {
        component:
          'The place where a person looks after agents. They work on their own, so the screen answers three questions: what needs me, what goes on, what is ready.',
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const note = (story: string) => ({ docs: { description: { story } } });

export const Tasks: Story = {
  name: '15.1 · Agent tasks',
  parameters: note(
    'What waits for the person comes first, and every such task says why it stopped and what to do. On a wide screen it is a board: moving a card pauses a task, lets it go on or closes it, and “Undo” brings it back. With less room the same tasks are lists.',
  ),
  render: () => <AgentTasks />,
};

const interaction = { tags: ['!dev', '!autodocs'], beforeEach: () => () => toast.clear() };

/** The column or the list of a state. */
const grid = (name: string) => within(screen.getByRole('grid', { name }));

export const AnswerInteraction: Story = {
  ...interaction,
  render: () => <AgentTasks />,
  play: async ({ canvas }) => {
    const title = 'Merge duplicate contacts';
    const open = async (name: string) => {
      await userEvent.click(canvas.getByRole('button', { name: new RegExp(`: ${name}$`) }));
      return within(await screen.findByRole('dialog', { name }));
    };
    let dialog = await open(title);
    await userEvent.click(dialog.getByRole('radio', { name: 'Something else' }));
    const send = dialog.getByRole('button', { name: 'Send the answer' });
    await expect(send).toBeDisabled();
    await userEvent.type(dialog.getByRole('textbox', { name: 'Your own answer' }), 'Ask the customer');
    await userEvent.click(send);

    const row = await waitFor(() => grid('Working').getByRole('row', { name: new RegExp(title) }));
    await expect(within(row).getByText(/Your answer: Ask the customer/)).toBeInTheDocument();
    // The button that was pressed is gone; the next task that waits takes the focus.
    const focusOn = (name: string, title: RegExp) =>
      waitFor(() => expect(grid(name).getByRole('row', { name: title })).toHaveFocus());
    await focusOn('Needs you', /^Invite customers/);

    dialog = await open('Invite customers to the webinar');
    await userEvent.click(dialog.getByRole('button', { name: 'Don’t send' }));
    await waitFor(() => expect(grid('Done').getByText(/Not sent, as you asked/)).toBeInTheDocument());

    dialog = await open('Write the release notes');
    await userEvent.click(dialog.getByRole('button', { name: 'Try again' }));
    await waitFor(() => expect(canvas.getAllByText('Nothing waits for you').length).toBeGreaterThan(0));
    await focusOn('Working', /^Write the release notes/);
  },
};

export const NewTaskInteraction: Story = {
  ...interaction,
  render: () => <AgentTasks />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'New task' }));
    const dialog = within(await screen.findByRole('dialog', { name: 'New task' }));
    await userEvent.type(dialog.getByRole('textbox', { name: 'What should be done?' }), 'Find three hotels');
    await userEvent.click(dialog.getByRole('button', { name: 'Start' }));
    await waitFor(() => expect(grid('Working').getByRole('row', { name: /Find three hotels/ })).toBeVisible());
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  },
};

/** Only a wide screen has the board. Moving a card changes the task, and “Undo” takes it back. */
export const BoardInteraction: Story = {
  ...interaction,
  render: () => <AgentTasks />,
  play: async ({ canvas }) => {
    const title = /Find out why customers leave/;
    const inColumn = (name: RegExp) => within(canvas.getByRole('group', { name }));
    inColumn(/^Working/)
      .getByRole('row', { name: title })
      .focus();
    await userEvent.keyboard('{ArrowRight}{Enter}');
    await waitFor(() => expect(document.activeElement).toHaveAccessibleName(/^Insert/));
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    const paused = () => canvas.queryByRole('button', { name: 'Continue: Find out why customers leave' });
    await waitFor(() => expect(paused()).toBeVisible());
    await userEvent.click(await screen.findByRole('button', { name: 'Undo' }));
    await waitFor(() => expect(inColumn(/^Working/).getByRole('row', { name: title })).toBeVisible());
    await expect(paused()).toBeNull();
  },
};

/** A phone: the whole row opens the task, and the answer is given in a sheet. */
export const PhoneInteraction: Story = {
  ...interaction,
  globals: { viewport: { value: 'mobile1' } },
  render: () => <AgentTasks />,
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('group', { name: 'Tasks by state' })).toBeNull();
    await userEvent.click(canvas.getByRole('row', { name: /^Compare competitor pricing/ }));
    const dialog = within(await screen.findByRole('dialog', { name: 'Compare competitor pricing' }));
    await userEvent.click(dialog.getByRole('button', { name: 'Pause' }));
    const row = await waitFor(() => grid('Needs you').getByRole('row', { name: /^Compare competitor pricing/ }));
    await expect(within(row).getByText(/^Paused/)).toBeInTheDocument();
    await waitFor(() => expect(grid('Working').getByRole('row')).toHaveFocus());
  },
};
