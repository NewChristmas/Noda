import type { Meta, StoryObj } from '@storybook/react-vite';
import { Separator } from 'react-aria-components';
import { AlignCenterHorizontal, AlignLeft, AlignRight, Copy, TextB, TextItalic, TrashSimple } from 'lucevias';
import { IconButton } from '../IconButton/IconButton';
import { ToggleButton } from '../ToggleButton/ToggleButton';
import { Toolbar } from './Toolbar';
import { expect, userEvent, within } from 'storybook/test';

const meta = {
  title: 'Buttons/Toolbar',
  component: Toolbar,
  args: { 'aria-label': 'Formatting', variant: 'plain', orientation: 'horizontal' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['plain', 'surface', 'floating'] },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
  },
  render: (args) => (
    <Toolbar {...args}>
      <ToggleButton variant="ghost" isIconOnly aria-label="Bold">
        <TextB aria-hidden />
      </ToggleButton>
      <ToggleButton variant="ghost" isIconOnly aria-label="Italic">
        <TextItalic aria-hidden />
      </ToggleButton>
      <Separator
        orientation={args.orientation === 'vertical' ? 'horizontal' : 'vertical'}
        className={
          args.orientation === 'vertical'
            ? 'h-1 w-20 bg-(--border-color-secondary)'
            : 'h-20 w-1 bg-(--border-color-secondary)'
        }
      />
      <IconButton variant="ghost" aria-label="Align left" icon={<AlignLeft aria-hidden />} />
      <IconButton variant="ghost" aria-label="Align center" icon={<AlignCenterHorizontal aria-hidden />} />
      <IconButton variant="ghost" aria-label="Align right" icon={<AlignRight aria-hidden />} />
    </Toolbar>
  ),
} satisfies Meta<typeof Toolbar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Surface: Story = { args: { variant: 'surface' } };
export const Floating: Story = { args: { variant: 'floating' } };
export const Vertical: Story = { args: { variant: 'surface', orientation: 'vertical' } };

export const Actions: Story = {
  args: { variant: 'floating', 'aria-label': 'Item actions' },
  render: (args) => (
    <Toolbar {...args}>
      <IconButton variant="ghost" aria-label="Copy" icon={<Copy aria-hidden />} />
      <IconButton variant="ghost" aria-label="Delete" icon={<TrashSimple aria-hidden />} />
    </Toolbar>
  ),
};

export const ToolbarInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const bold = c.getByRole('button', { name: 'Bold' });
    await userEvent.click(bold);
    await expect(bold).toHaveAttribute('aria-pressed', 'true');
    // Arrow keys move focus between the toolbar's controls.
    await userEvent.keyboard('{ArrowRight}');
    await expect(c.getByRole('button', { name: 'Italic' })).toHaveFocus();
  },
};
