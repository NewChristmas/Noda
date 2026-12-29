import type { Meta, StoryObj } from '@storybook/react-vite';
import { Kbd } from '../Kbd/Kbd';
import { SearchField } from './SearchField';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

const kbd = (
  <Kbd>
    <Kbd.Abbr title="Command">⌘</Kbd.Abbr>
    <Kbd.Content>K</Kbd.Content>
  </Kbd>
);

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

export const EqualEdgesInteraction: Story = {
  ...Sizes,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    // The magnifier and Clear are as far from the side of the field as from its top and bottom.
    for (const input of within(canvasElement).getAllByRole('searchbox')) {
      const field = input.parentElement!;
      const box = field.getBoundingClientRect();
      const icon = field.querySelector('svg')!.getBoundingClientRect();
      const clear = within(field).getByRole('button');
      await waitFor(() => expect(clear.getBoundingClientRect().width).toBe(clear.offsetWidth)); // the pop has ended
      const button = clear.getBoundingClientRect();
      await expect(icon.left - box.left).toBeCloseTo(icon.top - box.top, 0);
      await expect(box.right - button.right).toBeCloseTo(button.top - box.top, 0);
      await expect(box.bottom - button.bottom).toBeCloseTo(button.top - box.top, 0);
    }
  },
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
