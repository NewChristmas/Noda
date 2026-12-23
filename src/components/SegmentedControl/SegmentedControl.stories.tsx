import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { GridFour, ListBullets } from 'lucevias';
import { SegmentedControl, type SegmentedControlSize, type SegmentedControlVariant } from './SegmentedControl';

const meta = {
  title: 'Navigation/Segmented Control',
  component: SegmentedControl,
  args: { size: 'md', variant: 'default', 'aria-label': 'Period', defaultSelectedKey: 'day' },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    variant: { control: 'inline-radio', options: ['default', 'ghost', 'glass'] },
    isDisabled: { control: 'boolean' },
  },
  decorators: [
    (Story) => (
      <div className="w-320 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SegmentedControl>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <SegmentedControl {...args}>
      <SegmentedControl.Item value="day">Day</SegmentedControl.Item>
      <SegmentedControl.Item value="week">Week</SegmentedControl.Item>
      <SegmentedControl.Item value="month">Month</SegmentedControl.Item>
    </SegmentedControl>
  ),
};

/** Test-only: runs the interaction of Playground; hidden from the sidebar and docs. */
export const PlaygroundInteraction: Story = {
  ...Playground,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    await expect(c.getByRole('radio', { name: 'Week' })).toBeChecked();
  },
};

export const AllVariants: Story = {
  decorators: [],
  render: () => (
    <div className="flex w-320 flex-col gap-16">
      {(['default', 'ghost'] as SegmentedControlVariant[]).flatMap((variant) =>
        (['sm', 'md', 'lg'] as SegmentedControlSize[]).map((size) => (
          <SegmentedControl
            key={variant + size}
            variant={variant}
            size={size}
            aria-label={`${variant} ${size}`}
            defaultSelectedKey="day"
          >
            <SegmentedControl.Item value="day">Day</SegmentedControl.Item>
            <SegmentedControl.Item value="week">Week</SegmentedControl.Item>
            <SegmentedControl.Item value="month" isDisabled>
              Month
            </SegmentedControl.Item>
          </SegmentedControl>
        )),
      )}
    </div>
  ),
};

export const IconOnly: Story = {
  args: { defaultSelectedKey: 'list', 'aria-label': 'Layout' },
  render: (args) => (
    <SegmentedControl {...args}>
      <SegmentedControl.Item value="list" aria-label="List">
        <ListBullets aria-hidden />
      </SegmentedControl.Item>
      <SegmentedControl.Item value="grid" aria-label="Grid">
        <GridFour aria-hidden />
      </SegmentedControl.Item>
    </SegmentedControl>
  ),
};

export const WithIcons: Story = {
  render: (args) => (
    <SegmentedControl {...args} defaultSelectedKey="list">
      <SegmentedControl.Item value="list">
        <ListBullets aria-hidden />
        List
      </SegmentedControl.Item>
      <SegmentedControl.Item value="grid">
        <GridFour aria-hidden />
        Grid
      </SegmentedControl.Item>
    </SegmentedControl>
  ),
};

export const Disabled: Story = { ...Playground, args: { isDisabled: true } };
