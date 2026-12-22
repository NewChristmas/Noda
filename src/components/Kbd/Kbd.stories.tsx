import type { Meta, StoryObj } from '@storybook/react-vite';
import { Kbd } from './Kbd';

const meta = {
  title: 'Data Display/Kbd',
  component: Kbd,
  args: { variant: 'default' },
  argTypes: { variant: { control: 'inline-radio', options: ['default', 'light'] }, children: { control: false } },
  render: (args) => (
    <Kbd {...args}>
      <Kbd.Abbr title="Command">⌘</Kbd.Abbr>
      <Kbd.Content>K</Kbd.Content>
    </Kbd>
  ),
} satisfies Meta<typeof Kbd>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex items-center gap-16">
      <Kbd>
        <Kbd.Content>Esc</Kbd.Content>
      </Kbd>
      <Kbd variant="light">
        <Kbd.Content>Esc</Kbd.Content>
      </Kbd>
    </div>
  ),
};

export const Shortcut: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Kbd>
        <Kbd.Abbr title="Command">⌘</Kbd.Abbr>
      </Kbd>
      <Kbd>
        <Kbd.Abbr title="Shift">⇧</Kbd.Abbr>
      </Kbd>
      <Kbd>
        <Kbd.Content>P</Kbd.Content>
      </Kbd>
    </div>
  ),
};
