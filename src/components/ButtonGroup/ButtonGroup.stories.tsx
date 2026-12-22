import type { Meta, StoryObj } from '@storybook/react-vite';
import { Copy, ShareNetwork, Export } from 'lucevias';
import { Button } from '../Button/Button';
import { ButtonGroup } from './ButtonGroup';

const meta = {
  title: 'Buttons/Button Group',
  component: ButtonGroup,
  args: { 'aria-label': 'Card actions', isAttached: true, orientation: 'horizontal' },
  argTypes: {
    isAttached: { control: 'boolean' },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
  },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant="outline">Copy</Button>
      <Button variant="outline">Share</Button>
      <Button variant="outline">Export</Button>
    </ButtonGroup>
  ),
} satisfies Meta<typeof ButtonGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Spaced: Story = { args: { isAttached: false } };
export const Vertical: Story = { args: { orientation: 'vertical' } };

export const WithIcons: Story = {
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant="outline" size="sm">
        <Copy aria-hidden />
        Copy
      </Button>
      <Button variant="outline" size="sm">
        <ShareNetwork aria-hidden />
        Share
      </Button>
      <Button variant="outline" size="sm">
        <Export aria-hidden />
        Export
      </Button>
    </ButtonGroup>
  ),
};

export const SpacedPrimary: Story = {
  args: { isAttached: false },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant="secondary">Cancel</Button>
      <Button>Save changes</Button>
    </ButtonGroup>
  ),
};
