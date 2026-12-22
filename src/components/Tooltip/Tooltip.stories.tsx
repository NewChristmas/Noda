import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { Tooltip, type TooltipColor } from './Tooltip';
import { ArrowCounterClockwise, Link, TextB, TextItalic, TextUnderline } from 'lucevias';

const meta = {
  title: 'Overlays/Tooltip',
  component: Tooltip,
  args: {
    content: 'Copy card number',
    shortcut: '⌘C',
    color: 'default',
    placement: 'top',
    children: <Button variant="secondary">Hover me</Button>,
  },
  argTypes: {
    color: {
      control: 'select',
      options: ['default', 'blue', 'teal', 'green', 'lime', 'yellow', 'orange', 'red', 'magenta', 'purple', 'indigo'],
    },
    placement: { control: 'inline-radio', options: ['top', 'bottom', 'left', 'right'] },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-120 items-center justify-center p-64">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Tooltip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AllColors: Story = {
  render: () => (
    <div className="flex max-w-560 flex-wrap justify-center gap-x-24 gap-y-48 p-48">
      {(
        [
          'default',
          'blue',
          'teal',
          'green',
          'lime',
          'yellow',
          'orange',
          'red',
          'magenta',
          'purple',
          'indigo',
        ] as TooltipColor[]
      ).map((color) => (
        <Tooltip key={color} color={color} content="Copy card number">
          <Button variant="secondary" size="sm">
            {color}
          </Button>
        </Tooltip>
      ))}
    </div>
  ),
};

const tools = [
  { label: 'Bold', shortcut: '⌘B', icon: <TextB aria-hidden /> },
  { label: 'Italic', shortcut: '⌘I', icon: <TextItalic aria-hidden /> },
  { label: 'Underline', shortcut: '⌘U', icon: <TextUnderline aria-hidden /> },
  { label: 'Link', shortcut: '⌘K', icon: <Link aria-hidden /> },
  { label: 'Undo', shortcut: '⌘Z', icon: <ArrowCounterClockwise aria-hidden /> },
];

/** Hover a button, then move along the row: the one tooltip glides to the next button and swaps its label. */
export const SwitchingBetweenTriggers: Story = {
  render: (args) => (
    <div
      role="toolbar"
      aria-label="Formatting"
      className="flex gap-4 rounded-16 bg-secondary p-4 [--radius-outer:var(--radius-16)] [--pad:4px] [&_button]:nested-radius"
    >
      {tools.map((t) => (
        <Tooltip key={t.label} {...args} content={t.label} shortcut={t.shortcut}>
          <IconButton variant="ghost" aria-label={t.label} icon={t.icon} />
        </Tooltip>
      ))}
    </div>
  ),
};
