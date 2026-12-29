import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge, type BadgeColor, type BadgeSize, type BadgeVariant } from './Badge';

const meta = {
  title: 'Data Display/Badge',
  component: Badge,
  args: { children: 'Paid', variant: 'soft', color: 'default', size: 'md' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['soft', 'solid', 'outline'] },
    color: { control: 'select', options: ['default', 'accent', 'info', 'success', 'warning', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
} satisfies Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const names: Record<BadgeColor, string> = {
  default: 'Draft',
  accent: 'New',
  info: 'In review',
  success: 'Paid',
  warning: 'Due today',
  danger: 'Overdue',
};

export const AllVariants: Story = {
  render: () => (
    <div className="grid grid-cols-[repeat(5,auto)] items-center justify-start gap-16">
      {(['soft', 'solid', 'outline'] as BadgeVariant[]).flatMap((variant) =>
        (['sm', 'md'] as BadgeSize[]).flatMap((size) =>
          (['default', 'accent', 'info', 'success', 'warning', 'danger'] as BadgeColor[]).map((color) => (
            <Badge key={variant + size + color} variant={variant} size={size} color={color} dot>
              {names[color]}
            </Badge>
          )),
        ),
      )}
    </div>
  ),
};

export const WithDot: Story = { args: { dot: true } };
