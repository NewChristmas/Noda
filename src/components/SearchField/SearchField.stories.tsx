import type { Meta, StoryObj } from '@storybook/react-vite';
import { SearchField } from './SearchField';
import { expect, fn, userEvent, within } from 'storybook/test';

const kbd = <kbd className="rounded-4 bg-tertiary px-4 text-c2 text-secondary">⌘K</kbd>;

const meta = {
  title: 'Forms/Search Field',
  component: SearchField,
  args: { 'aria-label': 'Search transactions', placeholder: 'Search transactions', variant: 'filled', size: 'md' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['filled', 'outline', 'glass'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    isDisabled: { control: 'boolean' },
    shortcut: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="w-320 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SearchField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithShortcut: Story = { args: { shortcut: kbd, 'aria-keyshortcuts': 'Meta+K' } };

export const AllStates: Story = {
  render: (args) => (
    <div className="flex flex-col gap-16">
      {(['filled', 'outline'] as const).flatMap((variant) =>
        [{}, { defaultValue: 'Coffee' }, { isDisabled: true }, { isDisabled: true, defaultValue: 'Coffee' }].map(
          (s, i) => (
            <SearchField key={variant + i} {...args} aria-label={`Search ${variant} ${i}`} variant={variant} {...s} />
          ),
        ),
      )}
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-16">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <SearchField key={size} {...args} aria-label={`Search ${size}`} size={size} defaultValue="Coffee" />
      ))}
    </div>
  ),
};

export const SearchFieldInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn(), onSubmit: fn() },
  play: async ({ canvasElement, args }) => {
    const input = within(canvasElement).getByRole('searchbox', { name: 'Search transactions' });
    await userEvent.type(input, 'coffee{Enter}');
    await expect(args.onSubmit).toHaveBeenCalledWith('coffee');
    await userEvent.keyboard('{Escape}');
    await expect(input).toHaveValue('');
  },
};
