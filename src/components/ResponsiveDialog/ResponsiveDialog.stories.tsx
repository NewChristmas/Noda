import type { Meta, StoryObj } from '@storybook/react-vite';
import { ResponsiveDialog } from './ResponsiveDialog';
import { Button } from '../Button/Button';
import { ModalTrigger } from '../Modal/Modal';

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
        footer={<><Button variant="secondary" slot="close">Cancel</Button><Button slot="close">Save</Button></>}
      >
        Lists you share keep their old name for others until they reopen them.
      </ResponsiveDialog>
    </ModalTrigger>
  ),
};
