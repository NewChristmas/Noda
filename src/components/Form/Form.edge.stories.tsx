import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Button } from '../Button/Button';
import { TextField } from '../TextField/TextField';
import { Form } from './Form';

const meta = { title: 'Forms/Form', tags: ['!dev', '!autodocs'] } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Form
        title={long.label}
        description={long.text}
        actions={<Button type="submit">Save</Button>}
        onSubmit={(e) => e.preventDefault()}
      >
        <TextField label={long.label} name="label" isRequired errorMessage={long.text} />
        <TextField label={long.word} name="word" isRequired errorMessage={long.word} />
      </Form>
    </Edge>
  ),
  play: async (context) => {
    const canvas = within(context.canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    await expect(await canvas.findByRole('alert')).toBeVisible();
    await fits(context);
  },
};
