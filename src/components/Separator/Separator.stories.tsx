import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { Separator } from './Separator';

const meta = {
  title: 'Layout/Separator',
  component: Separator,
  args: { orientation: 'horizontal', variant: 'default', isDecorative: false, align: 'center' },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    variant: { control: 'inline-radio', options: ['default', 'secondary', 'tertiary'] },
    children: { control: 'text' },
    align: { control: 'inline-radio', options: ['center', 'start'] },
  },
  decorators: [
    (Story) => (
      <div className="flex h-48 w-320 max-w-full items-center">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Separator>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex w-320 flex-col gap-16">
      <Separator variant="default" />
      <Separator variant="secondary" />
      <Separator variant="tertiary" />
    </div>
  ),
};

export const Vertical: Story = {
  render: () => (
    <div className="flex h-24 items-center gap-12 text-p2">
      Profile <Separator orientation="vertical" /> Security <Separator orientation="vertical" /> Billing
    </div>
  ),
};

export const Decorative: Story = { args: { isDecorative: true } };

export const WithText: Story = { args: { children: 'or' } };

export const WithButton: Story = {
  args: {
    children: (
      <Button size="sm" variant="outline">
        Show more
      </Button>
    ),
  },
};

export const WithButtons: Story = {
  args: {
    children: (
      <>
        <Button size="sm" variant="secondary">
          Add a row
        </Button>
        <Button size="sm" variant="secondary">
          Add a note
        </Button>
      </>
    ),
  },
};

export const StartAligned: Story = { args: { align: 'start', variant: 'secondary', children: 'Earlier this month' } };

export const VerticalWithText: Story = {
  render: () => (
    <div className="flex h-120 w-320 max-w-full items-center gap-24 text-p2">
      <span className="flex-1 text-end">Scan the code</span>
      <Separator orientation="vertical">or</Separator>
      <span className="flex-1">Type the number</span>
    </div>
  ),
};

export const ColorInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { variant: 'secondary' },
  play: async ({ canvasElement }) => {
    // An <hr> has a border of its own; it must not cover the color of the variant.
    await expect(within(canvasElement).getByRole('separator')).toHaveStyle({ borderTopWidth: '0px' });
  },
};

const onPress = fn();

export const ContentInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { children: <Button onPress={onPress}>Show more</Button> },
  play: async ({ canvasElement }) => {
    onPress.mockClear();
    const canvas = within(canvasElement);
    // A separator role would hide the button from screen readers.
    await expect(canvas.queryByRole('separator')).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Show more' }));
    await expect(onPress).toHaveBeenCalledOnce();
  },
};
