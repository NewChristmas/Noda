import type { Meta, StoryObj } from '@storybook/react-vite';
import { opened } from '../../../.storybook/opened';
import { ResponsiveDialog } from './ResponsiveDialog';
import { Badge } from '../Badge/Badge';
import { Button } from '../Button/Button';
import { DescriptionList } from '../DescriptionList/DescriptionList';
import { ModalTrigger } from '../Modal/Modal';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';

const meta = {
  title: 'Overlays/Responsive Dialog',
  component: ResponsiveDialog,
  args: { title: 'Rename list', description: 'Only you see this name.', desktop: 'modal', size: 'md' },
  argTypes: {
    desktop: { control: 'inline-radio', options: ['modal', 'drawer'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof ResponsiveDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Modal md on a desktop, a Sheet that fits its content on a phone. */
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

/** `desktop="drawer"`: details on the right on a desktop, the same markup in a Sheet on a phone. */
export const Details: Story = {
  args: { title: 'Payment', description: 'Coffee Lab', desktop: 'drawer' },
  parameters: { docs: { story: { inline: false, iframeHeight: 520 } } },
  render: (args) => (
    <ModalTrigger defaultOpen>
      <Button>Show payment</Button>
      <ResponsiveDialog
        {...args}
        footer={
          <>
            <Button variant="secondary" slot="close">
              Dispute
            </Button>
            <Button slot="close">Repeat</Button>
          </>
        }
      >
        <DescriptionList>
          <DescriptionList.Item label="Amount">$4.50</DescriptionList.Item>
          <DescriptionList.Item label="Status">
            <Badge size="sm" color="success">
              Completed
            </Badge>
          </DescriptionList.Item>
          <DescriptionList.Item label="Card">•• 4821</DescriptionList.Item>
          <DescriptionList.Item label="Date">December 23, 9:41</DescriptionList.Item>
          <DescriptionList.Item label="Category">Cafes and restaurants</DescriptionList.Item>
        </DescriptionList>
      </ResponsiveDialog>
    </ModalTrigger>
  ),
};

/** Test-only: ends with the drawer open, for the axe check. */
export const DetailsInteraction: Story = {
  ...Details,
  tags: ['!dev', '!autodocs'],
  play: async () => {
    const dialog = await opened('dialog', 'Payment');
    await expect(dialog).toHaveAccessibleDescription('Coffee Lab');
    // On the right and as tall as the window, less 16 px on each side.
    const box = dialog.getBoundingClientRect();
    await expect(Math.round(window.innerWidth - box.right)).toBe(16);
    await expect(Math.round(box.height)).toBe(window.innerHeight - 32);
  },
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
