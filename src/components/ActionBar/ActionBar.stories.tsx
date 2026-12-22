import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowSquareOut, FolderOpen, ShareNetwork, TrashSimple } from 'lucevias';
import { Button } from '../Button/Button';
import { ActionBar } from './ActionBar';

const meta = {
  title: 'Buttons/Action Bar',
  component: ActionBar,
  args: { variant: 'default', selectedCount: 3, isAttached: false, onClear: () => {} },
  argTypes: {
    variant: { control: 'inline-radio', options: ['default', 'inverse'] },
    selectedCount: { control: 'number' },
    isAttached: { control: 'boolean' },
  },
  render: (args) => (
    <ActionBar {...args}>
      <Button variant="ghost" size="sm">
        <FolderOpen aria-hidden />
        Move
      </Button>
      <Button variant="ghost" size="sm">
        <ShareNetwork aria-hidden />
        Share
      </Button>
      <Button variant="danger-soft" size="sm">
        <TrashSimple aria-hidden />
        Delete
      </Button>
    </ActionBar>
  ),
} satisfies Meta<typeof ActionBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Inverse: Story = { args: { variant: 'inverse' } };
export const Attached: Story = { args: { isAttached: true }, parameters: { layout: 'fullscreen' } };
export const AttachedInverse: Story = {
  args: { isAttached: true, variant: 'inverse' },
  parameters: { layout: 'fullscreen' },
};
export const WithoutClear: Story = { args: { onClear: undefined } };
export const OpenLink: Story = {
  render: (args) => (
    <ActionBar {...args} selectedCount={1}>
      <Button variant="ghost" size="sm">
        <ArrowSquareOut aria-hidden />
        Open
      </Button>
    </ActionBar>
  ),
};
