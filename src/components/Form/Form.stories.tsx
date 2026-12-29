import { useState } from 'react';
import { CalendarDate } from '@internationalized/date';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { Checkbox, CheckboxGroup } from '../Checkbox/Checkbox';
import { DatePicker } from '../DatePicker/DatePicker';
import { ListBoxItem } from '../ListBox/ListBox';
import { Radio, RadioGroup } from '../Radio/Radio';
import { Select } from '../Select/Select';
import { TextField } from '../TextField/TextField';
import { Form } from './Form';

const meta = {
  title: 'Forms/Form',
  component: Form,
  args: { title: 'Open an account', description: 'It takes about 3 minutes. Fields with * are required.' },
  argTypes: {
    validationBehavior: { control: 'inline-radio', options: ['native', 'aria'] },
    actions: { control: false },
    children: { control: false },
  },
  parameters: { layout: 'padded' },
  render: (args) => (
    <Form
      {...args}
      actions={
        <>
          <Button type="submit">Open account</Button>
          <Button type="reset" variant="ghost">
            Cancel
          </Button>
        </>
      }
      onSubmit={(e) => e.preventDefault()}
    >
      <Form.Fieldset title="Personal details" description="As in your passport." columns={2}>
        <TextField label="First name" name="first" isRequired defaultValue="Aleksey" />
        <TextField label="Last name" name="last" isRequired defaultValue="Kolesnikov" />
      </Form.Fieldset>
      <Form.Fieldset title="Contact" description="We send the contract to this email.">
        <TextField
          label="Email"
          name="email"
          type="email"
          isRequired
          errorMessage={({ validationErrors }) => validationErrors[0] || 'Enter an email like name@example.com'}
        />
        <TextField label="Phone" name="phone" type="tel" isOptional />
        <Checkbox name="terms" isRequired errorMessage="Accept the terms to continue">
          I agree to the terms of service
        </Checkbox>
      </Form.Fieldset>
    </Form>
  ),
} satisfies Meta<typeof Form>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Submit with empty required fields to see the error summary. */
export const ErrorSummary: Story = {};

/** Errors from the server go to `validationErrors` by field name: the summary lists them too. Submit to see it. */
export const ServerErrors: Story = {
  render: function Render(args) {
    const [errors, setErrors] = useState({});
    return (
      <Form
        {...args}
        title="Sign up"
        description="We send a code to this email."
        validationErrors={errors}
        actions={<Button type="submit">Send code</Button>}
        onSubmit={(e) => {
          e.preventDefault();
          setErrors({ email: 'This email already has an account. Sign in instead.' });
        }}
      >
        <TextField label="Email" name="email" type="email" isRequired defaultValue="aleksey@example.com" />
      </Form>
    );
  },
};

const summaryOf = (canvasElement: HTMLElement) => within(canvasElement).findByRole('alert');
const lines = (summary: HTMLElement) =>
  within(summary)
    .getAllByRole('listitem')
    .map((li) => li.textContent);

function Profile() {
  const [isReadOnly, setReadOnly] = useState(true);
  return (
    <Form
      title="Profile"
      actions={
        <Button variant={isReadOnly ? 'outline' : 'primary'} onPress={() => setReadOnly(!isReadOnly)}>
          {isReadOnly ? 'Edit' : 'Done'}
        </Button>
      }
    >
      <Form.Fieldset title="Personal details">
        <TextField label="Name" defaultValue="Aleksey Kolesnikov" isRequired isReadOnly={isReadOnly} />
        <DatePicker label="Date of birth" defaultValue={new CalendarDate(1992, 4, 18)} isReadOnly={isReadOnly} />
        <Select label="Language" defaultSelectedKey="en" isReadOnly={isReadOnly}>
          <ListBoxItem id="en">English</ListBoxItem>
          <ListBoxItem id="ru">Russian</ListBoxItem>
        </Select>
        <Checkbox defaultSelected isReadOnly={isReadOnly}>
          Send me news
        </Checkbox>
      </Form.Fieldset>
    </Form>
  );
}

/** A profile that opens for reading; Edit turns the same fields on. */
export const ReadOnly: Story = { render: () => <Profile /> };

/** Test only: the summary lists every field with the words the field itself shows, and has the focus. */
export const ErrorSummaryTest: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open account' }));
    const summary = await summaryOf(canvasElement);
    await waitFor(() => expect(summary).toHaveFocus());
    await expect(within(summary).getByText('Fix 2 fields to continue')).toBeVisible();
    const [email, terms] = lines(summary);
    await expect(email).toMatch(/^Email: ./);
    await expect(terms).toBe('I agree to the terms of service: Accept the terms to continue');
  },
};

/** Test only: Tab and Enter go from the summary to a field; a fixed field leaves the list; a second submit is clean. */
export const KeyboardInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const email = canvas.getByRole('textbox', { name: /Email/ });
    await userEvent.type(email, '{Enter}');
    const summary = await summaryOf(canvasElement);
    await waitFor(() => expect(summary).toHaveFocus());
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await expect(email).toHaveFocus();
    await userEvent.keyboard('aleksey@example.com');
    await waitFor(() => expect(within(summary).getByText('Fix 1 field to continue')).toBeVisible());
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(summary).toHaveFocus());
    await expect(lines(summary)).toEqual(['I agree to the terms of service: Accept the terms to continue']);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    const terms = canvas.getByRole('checkbox', { name: /I agree/ });
    await expect(terms).toHaveFocus();
    await userEvent.keyboard(' ');
    await waitFor(() => expect(canvas.queryByRole('alert')).toBeNull());
  },
};

/** Test only: a group is one line, not one per option, and every link lands on the control a person fills in. */
export const FieldTypesInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <Form
      {...args}
      actions={
        <>
          <Button type="submit">Send</Button>
          <Button type="reset" variant="ghost">
            Clear
          </Button>
        </>
      }
      onSubmit={(e) => e.preventDefault()}
    >
      <Select label="Country" name="country" isRequired errorMessage="Choose a country">
        <ListBoxItem id="it">Italy</ListBoxItem>
      </Select>
      <DatePicker label="Start date" name="start" isRequired errorMessage="Choose a date" />
      <RadioGroup label="Plan" name="plan" isRequired errorMessage="Choose a plan">
        <Radio value="basic">Basic</Radio>
        <Radio value="pro">Pro</Radio>
      </RadioGroup>
      <CheckboxGroup label="Topics" name="topics" isRequired errorMessage="Choose a topic">
        <Checkbox value="news">News</Checkbox>
        <Checkbox value="offers">Offers</Checkbox>
      </CheckboxGroup>
    </Form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }));
    const summary = await summaryOf(canvasElement);
    await expect(lines(summary)).toEqual([
      'Country: Choose a country',
      'Start date: Choose a date',
      'Plan: Choose a plan',
      'Topics: Choose a topic',
    ]);
    const go = (name: string) => userEvent.click(within(summary).getByRole('link', { name }));
    await go('Country');
    await expect(canvas.getByRole('button', { name: /Country/ })).toHaveFocus();
    await go('Start date');
    await expect(canvas.getAllByRole('spinbutton')[0]).toHaveFocus();
    await go('Topics');
    await expect(canvas.getByRole('checkbox', { name: 'News' })).toHaveFocus();
    await go('Plan');
    await expect(canvas.getByRole('radio', { name: 'Basic' })).toHaveFocus();
    await userEvent.click(canvas.getByRole('radio', { name: 'Pro' }));
    await waitFor(() => expect(lines(summary)).toHaveLength(3));
    await userEvent.click(canvas.getByRole('button', { name: 'Clear' }));
    await waitFor(() => expect(canvas.queryByRole('alert')).toBeNull());
  },
};

/** Test only: an error from the server opens the summary, and the same error opens it again after the next submit. */
export const ServerErrorsInteraction: Story = {
  ...ServerErrors,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const email = canvas.getByRole('textbox', { name: /Email/ });
    for (const address of ['aleksey', 'maria']) {
      await userEvent.clear(email);
      await userEvent.type(email, `${address}@example.com`);
      // A real browser reports the change before Enter submits; a made-up key press would leave it for later.
      await userEvent.click(canvas.getByRole('button', { name: 'Send code' }));
      const summary = await summaryOf(canvasElement);
      await waitFor(() => expect(summary).toHaveFocus());
      await expect(lines(summary)).toEqual(['Email: This email already has an account. Sign in instead.']);
      await userEvent.click(within(summary).getByRole('link', { name: 'Email' }));
      await expect(email).toHaveFocus();
    }
  },
};

/** Test only: with `validationBehavior="aria"` the browser does not stop the submit, the summary shows all the same. */
export const AriaValidationInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <Form
      {...args}
      validationBehavior="aria"
      actions={<Button type="submit">Save</Button>}
      onSubmit={(e) => e.preventDefault()}
    >
      <TextField label="Nickname" name="nick" validate={(v) => (v.length < 3 ? 'Use at least 3 letters' : null)} />
    </Form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    const summary = await summaryOf(canvasElement);
    await expect(lines(summary)).toEqual(['Nickname: Use at least 3 letters']);
    await userEvent.type(canvas.getByRole('textbox', { name: 'Nickname' }), 'aleksey');
    await waitFor(() => expect(canvas.queryByRole('alert')).toBeNull());
  },
};
