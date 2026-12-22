import type { Meta, StoryObj } from '@storybook/react-vite';
import { Disclosure, DisclosureGroup } from './Disclosure';
import { expect, userEvent, within } from 'storybook/test';

const body = 'Cashback arrives on the 5th day of the next month, to the card you paid with.';

const meta = {
  title: 'Data Display/Disclosure',
  component: Disclosure,
  args: { size: 'md', isDisabled: false, defaultExpanded: true },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    isExpanded: { control: 'boolean' },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="w-360 p-24">
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <Disclosure {...args}>
      <Disclosure.Trigger>How is cashback paid?</Disclosure.Trigger>
      <Disclosure.Panel>{body}</Disclosure.Panel>
    </Disclosure>
  ),
} satisfies Meta<typeof Disclosure>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Collapsed: Story = { args: { defaultExpanded: false } };
export const Small: Story = { args: { size: 'sm' } };
export const Disabled: Story = { args: { isDisabled: true, defaultExpanded: false } };

export const Group: Story = {
  render: (args) => (
    <DisclosureGroup defaultExpandedKeys={['paid']}>
      {[
        ['paid', 'How is cashback paid?'],
        ['count', 'Which purchases count?'],
        ['limit', 'Is there a monthly limit?'],
      ].map(([id, title]) => (
        <Disclosure key={id} id={id} size={args.size}>
          <Disclosure.Trigger>{title}</Disclosure.Trigger>
          <Disclosure.Panel>{body}</Disclosure.Panel>
        </Disclosure>
      ))}
    </DisclosureGroup>
  ),
};

export const DisclosureInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { defaultExpanded: false },
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'How is cashback paid?' });
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Enter}');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  },
};
