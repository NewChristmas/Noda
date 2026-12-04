import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, type ButtonSize, type ButtonVariant } from './Button';
import { PlusCircle } from 'lucevias';

const meta = {
  title: 'Buttons/Button',
  component: Button,
  args: { children: 'Button Title', variant: 'primary', size: 'md' },
  argTypes: {
    variant: { control: 'select', options: ['primary', 'secondary', 'tertiary', 'outline', 'ghost', 'danger', 'danger-soft'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const plus = <PlusCircle aria-hidden />;

export const AllVariants: Story = {
  render: () => (
    <div className="grid grid-cols-[repeat(4,auto)] items-center gap-16">
      {(['primary', 'secondary', 'tertiary', 'outline', 'ghost', 'danger', 'danger-soft'] as ButtonVariant[]).flatMap((variant) =>
        (['sm', 'md', 'lg'] as ButtonSize[])
          .map((size) => <Button key={variant + size} variant={variant} size={size}>Button Title</Button>)
          .concat(<Button key={variant + 'states'} variant={variant} isPending>Pending</Button>),
      )}
    </div>
  ),
};

export const WithIcons: Story = { args: { children: <>{plus}Button Title{plus}</> } };
export const PendingWithIcon: Story = { args: { isPending: true, children: <>{plus}Button Title</> } };
export const Disabled: Story = { args: { isDisabled: true } };
export const Pending: Story = { args: { isPending: true } };
