import type { Meta, StoryObj } from '@storybook/react-vite';
import { TrendChip, type Trend, type TrendChipSize, type TrendChipVariant } from './TrendChip';

const trends: Trend[] = ['up', 'down', 'neutral'];
const variants: TrendChipVariant[] = ['primary', 'secondary', 'soft', 'tertiary'];

const meta = {
  title: 'Data Display/Trend Chip',
  component: TrendChip,
  args: { children: '3.3%', trend: 'up', variant: 'soft', size: 'md', hideIcon: false, prefix: '', suffix: '' },
  argTypes: {
    trend: { control: 'inline-radio', options: trends },
    variant: { control: 'inline-radio', options: variants },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    prefix: { control: 'text' },
    suffix: { control: 'text' },
  },
} satisfies Meta<typeof TrendChip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AllVariants: Story = {
  render: () => (
    <div className="grid grid-cols-[repeat(4,auto)] justify-start gap-16">
      {trends.flatMap((trend) =>
        variants.map((variant) => (
          <TrendChip key={trend + variant} trend={trend} variant={variant}>
            3.3%
          </TrendChip>
        )),
      )}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-16">
      {(['sm', 'md', 'lg'] as TrendChipSize[]).map((size) => (
        <TrendChip key={size} size={size}>
          3.3%
        </TrendChip>
      ))}
    </div>
  ),
};

export const PrefixAndSuffix: Story = { args: { prefix: '+', suffix: 'MoM', children: '3.3%' } };
export const WithoutIcon: Story = { args: { hideIcon: true, trend: 'down', children: '1.2%' } };
