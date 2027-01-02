import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Database, EnvelopeSimple, Terminal } from 'lucevias';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { opened } from '../../../.storybook/opened';
import {
  Confirmation,
  ConfirmationAccepted,
  ConfirmationAction,
  ConfirmationActions,
  ConfirmationContent,
  ConfirmationDescription,
  ConfirmationIcon,
  ConfirmationRejected,
  ConfirmationRequest,
  ConfirmationTitle,
} from './Confirmation';
import { ConfirmationDuration, type ConfirmationDurationValue } from './ConfirmationDuration';
import { ConfirmationOption, ConfirmationOptions, ConfirmationOwnAnswer } from './ConfirmationOptions';

const meta = {
  title: 'AI/Confirmation',
  component: Confirmation,
  args: { state: 'requested' },
  argTypes: { state: { control: 'inline-radio', options: ['requested', 'accepted', 'rejected'] } },
  decorators: [
    (Story) => (
      <div className="w-480 p-24">
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <Confirmation icon={<Terminal />} {...args}>
      <ConfirmationRequest>
        <ConfirmationIcon>
          <Terminal />
        </ConfirmationIcon>
        <ConfirmationContent>
          <ConfirmationTitle>Run npm install?</ConfirmationTitle>
          <ConfirmationDescription>The command runs in this project.</ConfirmationDescription>
        </ConfirmationContent>
        <ConfirmationActions>
          <ConfirmationAction variant="outline">Deny</ConfirmationAction>
          <ConfirmationAction>Approve</ConfirmationAction>
        </ConfirmationActions>
      </ConfirmationRequest>
      <ConfirmationAccepted>Ran npm install</ConfirmationAccepted>
      <ConfirmationRejected>Denied npm install</ConfirmationRejected>
    </Confirmation>
  ),
} satisfies Meta<typeof Confirmation>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Requested: Story = { args: { state: 'requested' } };
export const Accepted: Story = { args: { state: 'accepted' } };
export const Rejected: Story = { args: { state: 'rejected' } };

const lasts: Record<ConfirmationDurationValue, string> = {
  once: 'Allowed once',
  hour: 'Allowed for 1 hour',
  always: 'Always allowed',
};

/** The user decides how long the permission lasts. The shortest time is chosen at the start. */
export const Duration: Story = {
  argTypes: { state: { control: false } },
  render: function Render({ state: start, ...args }) {
    const [state, setState] = useState(start);
    const [duration, setDuration] = useState<ConfirmationDurationValue>('once');
    return (
      <Confirmation icon={<Terminal />} state={state} {...args}>
        <ConfirmationRequest>
          <ConfirmationIcon>
            <Terminal />
          </ConfirmationIcon>
          <ConfirmationContent>
            <ConfirmationTitle>Run npm install?</ConfirmationTitle>
            <ConfirmationDescription>The command runs in this project.</ConfirmationDescription>
            <ConfirmationDuration value={duration} onChange={setDuration} />
          </ConfirmationContent>
          <ConfirmationActions>
            <ConfirmationAction variant="outline" onPress={() => setState('rejected')}>
              Deny
            </ConfirmationAction>
            <ConfirmationAction onPress={() => setState('accepted')}>Approve</ConfirmationAction>
          </ConfirmationActions>
        </ConfirmationRequest>
        <ConfirmationAccepted description={lasts[duration]}>Ran npm install</ConfirmationAccepted>
        <ConfirmationRejected>Denied npm install</ConfirmationRejected>
      </Confirmation>
    );
  },
};

/** Your own times, each with what it covers. */
export const OwnDurations: Story = {
  argTypes: { state: { control: false } },
  render: () => (
    <Confirmation>
      <ConfirmationRequest>
        <ConfirmationIcon>
          <EnvelopeSimple />
        </ConfirmationIcon>
        <ConfirmationContent>
          <ConfirmationTitle>Send the email to Anna?</ConfirmationTitle>
          <ConfirmationDescription>It goes out from your work address.</ConfirmationDescription>
          <ConfirmationDuration
            options={[
              { value: 'email', label: 'This email only' },
              { value: 'chat', label: 'Emails in this chat', description: 'Until the chat is closed' },
              { value: 'person', label: 'All emails to Anna', description: 'Until you turn it off in Settings' },
            ]}
          />
        </ConfirmationContent>
        <ConfirmationActions>
          <ConfirmationAction variant="outline">Don’t send</ConfirmationAction>
          <ConfirmationAction>Send</ConfirmationAction>
        </ConfirmationActions>
      </ConfirmationRequest>
    </Confirmation>
  ),
};

/** A question with ready answers. One press answers it; the keys 1 to 4 do the same. */
export const Question: Story = {
  argTypes: { state: { control: false } },
  render: function Render({ state: start, ...args }) {
    const [state, setState] = useState(start);
    const [answer, setAnswer] = useState('');
    const reply = (text: string) => {
      setAnswer(text);
      setState('accepted');
    };
    return (
      <Confirmation icon={<Database />} state={state} {...args}>
        <ConfirmationRequest>
          <ConfirmationIcon>
            <Database />
          </ConfirmationIcon>
          <ConfirmationContent>
            <ConfirmationTitle>Which database should the app use?</ConfirmationTitle>
            <ConfirmationDescription>It is hard to change later.</ConfirmationDescription>
          </ConfirmationContent>
          <ConfirmationOptions onAnswer={reply}>
            <ConfirmationOption value="PostgreSQL" description="Fits most apps, needs a server">
              PostgreSQL
            </ConfirmationOption>
            <ConfirmationOption value="SQLite" description="One file, no server, one writer at a time">
              SQLite
            </ConfirmationOption>
            <ConfirmationOption value="the current one">Keep the current one</ConfirmationOption>
            <ConfirmationOwnAnswer onSubmit={reply} />
          </ConfirmationOptions>
        </ConfirmationRequest>
        <ConfirmationAccepted description="Database for the app">You chose {answer}</ConfirmationAccepted>
      </Confirmation>
    );
  },
};

export const DurationOpen: Story = {
  ...Duration,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: /How long to allow/ }));
    await opened('listbox');
  },
};

export const DurationInteraction: Story = {
  ...Duration,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const duration = c.getByRole('button', { name: /How long to allow/ });
    // Nothing longer than once without a choice.
    await expect(duration).toHaveTextContent('Allow once');
    await userEvent.click(duration);
    await opened('listbox');
    await userEvent.click(screen.getByRole('option', { name: 'Allow for 1 hour' }));
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    // Choosing the time approves nothing.
    await userEvent.click(c.getByRole('button', { name: 'Approve' }));
    await expect(c.getByText('Ran npm install')).toBeVisible();
    await expect(c.getByText('Allowed for 1 hour')).toBeVisible();
    await expect(canvasElement.querySelector('[data-slot=confirmation]')).toHaveFocus();
  },
};

const onAnswer = fn();
const onOwnAnswer = fn();

export const QuestionInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Confirmation>
      <ConfirmationRequest>
        <ConfirmationContent>
          <ConfirmationTitle>Which room?</ConfirmationTitle>
        </ConfirmationContent>
        <ConfirmationOptions onAnswer={onAnswer}>
          <ConfirmationOption value="small">The small one</ConfirmationOption>
          <ConfirmationOption value="large" isDisabled>
            The large one
          </ConfirmationOption>
          {['garden', 'roof'].map((place) => (
            <ConfirmationOption key={place} value={place}>
              On the {place}
            </ConfirmationOption>
          ))}
          <ConfirmationOwnAnswer onSubmit={onOwnAnswer} />
        </ConfirmationOptions>
        <ConfirmationActions>
          <ConfirmationAction variant="outline">Skip</ConfirmationAction>
        </ConfirmationActions>
      </ConfirmationRequest>
    </Confirmation>
  ),
  play: async ({ canvasElement }) => {
    onAnswer.mockClear();
    onOwnAnswer.mockClear();
    const c = within(canvasElement);
    await expect(c.getByRole('list', { name: 'Which room?' })).toBeVisible();

    // Outside the card the keys do nothing: the user may be typing in the chat.
    await userEvent.keyboard('1');
    await expect(onAnswer).not.toHaveBeenCalled();

    await userEvent.click(c.getByRole('button', { name: 'The small one' }));
    await expect(onAnswer).toHaveBeenLastCalledWith('small');
    await userEvent.keyboard('4');
    await expect(onAnswer).toHaveBeenLastCalledWith('roof');
    await expect(onAnswer).toHaveBeenCalledTimes(2);
    // A disabled answer and a number that is not in the list.
    await userEvent.keyboard('29');
    await expect(onAnswer).toHaveBeenCalledTimes(2);
    // From any button of the card.
    c.getByRole('button', { name: 'Skip' }).focus();
    await userEvent.keyboard('3');
    await expect(onAnswer).toHaveBeenLastCalledWith('garden');

    await userEvent.keyboard('5');
    const field = c.getByRole('textbox', { name: 'Something else' });
    await expect(field).toHaveFocus();
    await userEvent.keyboard(' {Enter}');
    await expect(onOwnAnswer).not.toHaveBeenCalled();
    await userEvent.keyboard('Room 1 {Enter}');
    await expect(onOwnAnswer).toHaveBeenLastCalledWith('Room 1');
    await userEvent.click(c.getByRole('button', { name: 'Send' }));
    await expect(onOwnAnswer).toHaveBeenCalledTimes(2);
    await expect(onAnswer).toHaveBeenCalledTimes(3);
  },
};
