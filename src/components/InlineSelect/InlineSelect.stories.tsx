import type { Meta, StoryObj } from '@storybook/react-vite';
import { Buildings } from 'lucevias';
import { Avatar } from '../Avatar/Avatar';
import { ListBoxItem } from '../ListBox/ListBox';
import { InlineSelect } from './InlineSelect';
import { expect, fn, screen, userEvent, within, type Mock } from 'storybook/test';

const meta = {
  title: 'Selection/Inline Select',
  component: InlineSelect,
  args: {
    'aria-label': 'Workspace',
    defaultSelectedKey: 'northwind',
    placement: 'bottom end',
    selectionMode: 'single',
  },
  argTypes: {
    placement: { control: 'inline-radio', options: ['bottom end', 'bottom start', 'top end', 'top start'] },
    selectionMode: { control: 'inline-radio', options: ['single', 'multiple'] },
    children: { control: false },
    startContent: { control: false },
    indicator: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-240 w-320 justify-center pt-16">
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { story: { inline: false, iframeHeight: 320 } } },
} satisfies Meta;
export default meta;
type Story = StoryObj; // loose: InlineSelect is generic over its selection mode

const options = (
  <>
    <ListBoxItem id="northwind">Northwind Labs</ListBoxItem>
    <ListBoxItem id="acme">Acme Corp</ListBoxItem>
    <ListBoxItem id="maple">Maple Studio</ListBoxItem>
    <ListBoxItem id="old" isDisabled>
      Archived team
    </ListBoxItem>
  </>
);

export const Playground: Story = { render: (args) => <InlineSelect {...args}>{options}</InlineSelect> };
export const Open: Story = {
  args: { defaultOpen: true },
  render: (args) => <InlineSelect {...args}>{options}</InlineSelect>,
};
export const OpenBottomStart: Story = {
  args: { defaultOpen: true, placement: 'bottom start' },
  render: (args) => <InlineSelect {...args}>{options}</InlineSelect>,
};
export const OpenTopEnd: Story = {
  args: { defaultOpen: true, placement: 'top end' },
  decorators: [
    (Story) => (
      <div className="flex min-h-240 w-320 items-end justify-center">
        <Story />
      </div>
    ),
  ],
  render: (args) => <InlineSelect {...args}>{options}</InlineSelect>,
};
export const OpenTopStart: Story = {
  args: { defaultOpen: true, placement: 'top start' },
  decorators: [
    (Story) => (
      <div className="flex min-h-240 w-320 items-end justify-center">
        <Story />
      </div>
    ),
  ],
  render: (args) => <InlineSelect {...args}>{options}</InlineSelect>,
};
export const WithAvatar: Story = {
  args: { startContent: <Avatar size={20} shape="square" name="Northwind Labs" /> },
  render: (args) => <InlineSelect {...args}>{options}</InlineSelect>,
};
export const WithIcon: Story = {
  args: { startContent: <Buildings /> },
  render: (args) => <InlineSelect {...args}>{options}</InlineSelect>,
};
export const Disabled: Story = {
  args: { isDisabled: true },
  render: (args) => <InlineSelect {...args}>{options}</InlineSelect>,
};
export const Multiple: Story = {
  args: { selectionMode: 'multiple', defaultValue: ['northwind', 'acme'], defaultOpen: true },
  render: (args) => <InlineSelect {...args}>{options}</InlineSelect>,
};
export const InSentence: Story = {
  render: (args) => (
    // Not a <p>: the select renders a <div>, which HTML doesn't allow in a paragraph.
    <div className="text-p2 text-secondary">
      Showing reports for <InlineSelect {...args}>{options}</InlineSelect> this month.
    </div>
  ),
};

export const InlineSelectInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onSelectionChange: fn() },
  render: (args) => <InlineSelect {...args}>{options}</InlineSelect>,
  play: async ({ canvasElement, args }) => {
    const trigger = within(canvasElement).getByRole('button', { name: /Workspace|Northwind/ });
    await expect(trigger).toHaveTextContent('Northwind Labs');
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole('option', { name: /Acme Corp/ }));
    await expect((args as { onSelectionChange: Mock }).onSelectionChange).toHaveBeenLastCalledWith('acme');
    await expect(trigger).toHaveTextContent('Acme Corp');
  },
};
