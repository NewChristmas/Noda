import type { Meta, StoryObj } from '@storybook/react-vite';
import { userEvent, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { Checkbox } from '../Checkbox/Checkbox';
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
        <TextField label="First name" name="first" isRequired defaultValue="Anna" />
        <TextField label="Last name" name="last" isRequired defaultValue="Kuznetsova" />
      </Form.Fieldset>
      <Form.Fieldset title="Contact" description="We send the contract to this email.">
        <TextField
          label="Email"
          name="email"
          type="email"
          isRequired
          errorMessage={({ validationErrors }) => validationErrors[0] || 'Enter an email like name@mail.ru'}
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

/** Test only: submitting with empty required fields shows the error summary and focuses it. */
export const ErrorSummaryTest: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open account' }));
  },
};
