import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { Tooltip, type TooltipColor } from './Tooltip';
import { expect, fireEvent, screen, userEvent, waitFor, within } from 'storybook/test';
import { ArrowCounterClockwise, Link, TextB, TextItalic, TextUnderline } from 'lucevias';

const meta = {
  title: 'Overlays/Tooltip',
  component: Tooltip,
  args: {
    content: 'Copy card number',
    shortcut: '⌘C',
    color: 'default',
    placement: 'top',
    children: <Button variant="secondary">4417 1234 5678 4821</Button>,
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

const tooltip = () => screen.queryByRole('tooltip');

/** Hover, moving to a neighbour, resting on the popup, Escape, a press and keyboard focus. */
export const Interaction: Story = {
  ...SwitchingBetweenTriggers,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const [bold, italic] = within(canvasElement).getAllByRole('button');

    // Opens on hover and describes its trigger.
    await userEvent.hover(bold);
    const popup = await screen.findByRole('tooltip');
    expect(popup).toHaveTextContent('Bold⌘B');
    expect(bold).toHaveAttribute('aria-describedby', popup.id);

    // The same popup moves on to the next trigger; the old text is gone when the glide ends.
    await userEvent.unhover(bold);
    await userEvent.hover(italic);
    await waitFor(() => expect(popup).toHaveTextContent(/^Italic⌘I$/));
    expect(screen.getAllByRole('tooltip')).toEqual([popup]);
    expect(italic).toHaveAttribute('aria-describedby', popup.id);
    expect(bold).not.toHaveAttribute('aria-describedby');
    const center = (el: Element) => el.getBoundingClientRect().x + el.getBoundingClientRect().width / 2;
    await waitFor(() => expect(Math.abs(center(popup) - center(italic))).toBeLessThan(1));

    // Stays open under the pointer, closes after it leaves.
    await userEvent.unhover(italic);
    await userEvent.hover(popup);
    await new Promise((done) => setTimeout(done, 600));
    expect(tooltip()).toBeVisible();
    await userEvent.unhover(popup);
    await waitFor(() => expect(tooltip()).toBeNull());

    // Escape and a press close it at once.
    await userEvent.hover(bold);
    await screen.findByRole('tooltip');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(tooltip()).toBeNull());
    await userEvent.unhover(bold);
    await userEvent.hover(italic);
    await screen.findByRole('tooltip');
    await userEvent.click(italic);
    await waitFor(() => expect(tooltip()).toBeNull());
    await userEvent.unhover(italic);

    // Keyboard focus opens it too; touch does not.
    await userEvent.tab();
    await screen.findByRole('tooltip');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(tooltip()).toBeNull());
    await new Promise((done) => setTimeout(done, 400));
    fireEvent.pointerEnter(bold, { pointerType: 'touch' });
    await new Promise((done) => setTimeout(done, 700));
    expect(tooltip()).toBeNull();
  },
};
