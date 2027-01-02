import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import { opened } from '../../.storybook/opened';
import { toast } from '../components/Toast/Toast';
import { AgentRun } from './screens/AgentRun';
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

export const Run: Story = {
  name: '15.2 · One agent run',
  parameters: note(
    'Three agents work on one task and the person can step in at any moment. A note waits over the field until the current step ends. Two agents set the same price, so the screen asks which one stays. Every change can be undone, together with what was built on it. On a wide screen the chat stands next to the plan, the files and the changes; with less room they are tabs.',
  ),
  render: () => <AgentRun />,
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
      return within(await opened('dialog', name));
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
    const dialog = within(await opened('dialog', 'New task'));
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
    const dialog = within(await opened('dialog', 'Compare competitor pricing'));
    await userEvent.click(dialog.getByRole('button', { name: 'Pause' }));
    const row = await waitFor(() => grid('Needs you').getByRole('row', { name: /^Compare competitor pricing/ }));
    await expect(within(row).getByText(/^Paused/)).toBeInTheDocument();
    await waitFor(() => expect(grid('Working').getByRole('row')).toHaveFocus());
  },
};

/** An event in the log of changes, the newest one that fits. */
const change = (name: RegExp) =>
  within(screen.getAllByRole('listitem').filter((item) => within(item).queryByText(name))[0]);

/** The price that loses takes along what was built on it, and the next price can still be chosen in the log. */
export const ConflictInteraction: Story = {
  ...interaction,
  render: () => <AgentRun />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Choose a price' }));
    const dialog = within(await opened('dialog', 'Which price stays?'));
    const keep = dialog.getByRole('button', { name: 'Keep this price' });
    await expect(keep).toBeDisabled();
    await userEvent.click(dialog.getByRole('radio', { name: /^\$27\.00/ }));
    await userEvent.click(keep);

    await waitFor(() => expect(canvas.queryByRole('button', { name: 'Choose a price' })).toBeNull());
    // The price of Analyst and the Pricing page that showed it.
    await waitFor(() => expect(canvas.getAllByText('Undone')).toHaveLength(2));
    await expect(canvas.getByText(/You kept \$27\.00/)).toBeVisible();
    await expect(canvas.queryByText('Conflict')).toBeNull();
    // The button that opened the dialog is gone.
    await waitFor(() => expect(canvas.getByText('Raise prices from February')).toHaveFocus());

    await userEvent.click(change(/set the price of the/).getByRole('button', { name: 'Redo' }));
    await expect(canvas.queryByText('Undone')).toBeNull();
    await expect(canvas.getByRole('button', { name: 'Choose a price' })).toBeVisible();
  },
};

/** Undoing one of the two prices settles the conflict too. */
export const UndoInteraction: Story = {
  ...interaction,
  render: () => <AgentRun />,
  play: async ({ canvas }) => {
    await userEvent.click(change(/changed the price of the/).getByRole('button', { name: 'Undo' }));
    await waitFor(() => expect(canvas.queryByText('Conflict')).toBeNull());
    await expect(canvas.getAllByText('Undone')).toHaveLength(1);

    await userEvent.click(change(/set the price of the/).getByRole('button', { name: 'Undo' }));
    const dialog = within(await opened('dialog', 'Undo this action?'));
    await expect(dialog.getByText('The new price on the Pricing page')).toBeVisible();
    await userEvent.click(dialog.getByRole('button', { name: 'Undo 2 actions' }));
    await waitFor(() => expect(canvas.getAllByText('Undone')).toHaveLength(3));
  },
};

/** A note waits for the current step, can be taken back into the field, and waits longer while the run is paused. */
export const NoteInteraction: Story = {
  ...interaction,
  render: () => <AgentRun stepTime={300} />,
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Note for the agents' });
    const waiting = () => canvas.queryByRole('list', { name: /queue/i });
    await userEvent.click(canvas.getByRole('button', { name: 'Pause' }));
    await expect(canvas.getAllByText('Paused')).toHaveLength(2);
    await userEvent.type(field, 'Keep the Starter plan at $9{Enter}');
    await expect(field).toHaveValue('');
    await expect(waiting()).toBeVisible();
    // The note takes room from the chat, and the last message stays in view.
    const last = canvas.getAllByRole('article').at(-1) as HTMLElement;
    await waitFor(() =>
      expect(last.getBoundingClientRect().bottom).toBeLessThan(waiting()?.getBoundingClientRect().top ?? 0),
    );
    await new Promise((done) => setTimeout(done, 500));
    await expect(waiting()).toBeVisible();

    await userEvent.click(canvas.getByRole('button', { name: /edit/i }));
    await expect(waiting()).toBeNull();
    await expect(field).toHaveValue('Keep the Starter plan at $9');
    await expect(field).toHaveFocus();
    await userEvent.keyboard(' until March{Enter}');

    await userEvent.click(canvas.getByRole('button', { name: 'Continue' }));
    await waitFor(() => expect(waiting()).toBeNull());
    const log = within(canvas.getByRole('log'));
    await expect(log.getByText('Keep the Starter plan at $9 until March')).toBeVisible();
    await expect(canvas.getByText('3 of 6 done')).toBeVisible();
  },
};

/** A phone: the same parts are tabs, and the conflict is in sight from each of them. */
export const RunPhoneInteraction: Story = {
  ...interaction,
  globals: { viewport: { value: 'mobile1' } },
  render: () => <AgentRun />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('log')).toBeVisible();
    await userEvent.type(canvas.getByRole('textbox', { name: 'Note for the agents' }), 'Not sent yet');
    await userEvent.click(canvas.getByRole('tab', { name: 'Files' }));
    await expect(canvas.getByRole('row', { name: /^Price list/ })).toHaveTextContent('Conflict');
    await userEvent.click(canvas.getByRole('button', { name: 'Choose a price' }));
    const dialog = within(await opened('dialog', 'Which price stays?'));
    await userEvent.click(dialog.getByRole('radio', { name: /^\$29\.00/ }));
    await userEvent.click(dialog.getByRole('button', { name: 'Keep this price' }));
    await waitFor(() => expect(canvas.getByRole('row', { name: /^Price list/ })).not.toHaveTextContent('Conflict'));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await userEvent.click(canvas.getByRole('tab', { name: 'Chat' }));
    await expect(canvas.getByRole('textbox', { name: 'Note for the agents' })).toHaveValue('Not sent yet');
  },
};
