import type { Meta, StoryObj } from '@storybook/react-vite';
import { opened } from '../../../.storybook/opened';
import { ResponsiveDialog } from './ResponsiveDialog';
import { Button } from '../Button/Button';
import { ModalTrigger } from '../Modal/Modal';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';

const meta = {
  title: 'Overlays/Responsive Dialog',
  component: ResponsiveDialog,
  args: { title: 'Rename list', description: 'Only you see this name.' },
} satisfies Meta<typeof ResponsiveDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Modal md from 768 px, a Sheet that fits its content below. Resize the viewport to switch. */
export const Playground: Story = {
  render: (args) => (
    <ModalTrigger>
      <Button>Rename</Button>
      <ResponsiveDialog
        {...args}
        footer={
          <>
            <Button variant="secondary" slot="close">
              Cancel
            </Button>
            <Button slot="close">Save</Button>
          </>
        }
      >
        Lists you share keep their old name for others until they reopen them.
      </ResponsiveDialog>
    </ModalTrigger>
  ),
};

export const ResponsiveDialogInteraction: Story = {
  ...Playground,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Rename' }));
    const dialog = await screen.findByRole('dialog');
    await expect(dialog).toHaveTextContent('Rename list');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  },
};

/** Test-only: ends with the dialog open, for the axe check. */
export const OpenInteraction: Story = {
  ...Playground,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Rename' }));
    await expect(await opened('dialog', 'Rename list')).toHaveAccessibleDescription('Only you see this name.');
  },
};
