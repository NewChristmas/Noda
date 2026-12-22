import type { Meta, StoryObj } from '@storybook/react-vite';
import { Surface, type SurfaceVariant } from './Surface';

const meta = {
  title: 'Layout/Surface',
  component: Surface,
  args: { variant: 'default', children: 'Content goes here' },
  argTypes: {
    variant: { control: 'select', options: ['default', 'secondary', 'tertiary', 'outline'] },
    as: { control: 'inline-radio', options: ['div', 'section', 'aside'] },
  },
} satisfies Meta<typeof Surface>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-16">
      {(['default', 'secondary', 'tertiary', 'outline'] as SurfaceVariant[]).map((variant) => (
        <Surface key={variant} variant={variant} className="text-center">
          {variant}
        </Surface>
      ))}
    </div>
  ),
};

/** Step one level per layer: secondary inside default inside the page. */
export const Nested: Story = {
  render: () => (
    <Surface variant="default">
      <Surface variant="secondary">
        <Surface variant="tertiary">Three levels is the limit</Surface>
      </Surface>
    </Surface>
  ),
};
