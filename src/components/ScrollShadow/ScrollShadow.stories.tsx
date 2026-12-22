import type { Meta, StoryObj } from '@storybook/react-vite';
import { ScrollShadow } from './ScrollShadow';

const items = ['All', 'Cafes', 'Taxi', 'Groceries', 'Health', 'Transport', 'Travel', 'Shopping', 'Subscriptions'];

const meta = {
  title: 'Layout/Scroll Shadow',
  component: ScrollShadow,
  args: { orientation: 'vertical', visibility: 'both', 'aria-label': 'Categories' },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] },
    visibility: { control: 'inline-radio', options: ['both', 'start', 'end', 'none'] },
    size: { control: 'number' },
  },
  render: (args) => (
    <ScrollShadow
      {...args}
      className={args.orientation === 'horizontal' ? 'w-full max-w-240' : 'h-160 w-full max-w-240'}
    >
      <ul className={`m-0 flex list-none gap-8 p-0 ${args.orientation === 'horizontal' ? 'w-max' : 'flex-col'}`}>
        {items.map((item) => (
          <li key={item} className="rounded-8 bg-secondary px-12 py-8 text-p2">
            {item}
          </li>
        ))}
      </ul>
    </ScrollShadow>
  ),
} satisfies Meta<typeof ScrollShadow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Horizontal: Story = { args: { orientation: 'horizontal' } };
export const EndOnly: Story = { args: { visibility: 'end' } };
