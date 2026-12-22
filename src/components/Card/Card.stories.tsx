import type { Meta, StoryObj } from '@storybook/react-vite';
import placeholder from '../../../.storybook/assets/placeholder.jpg';
import { Button } from '../Button/Button';
import { Image } from '../Image/Image';
import { Card, type CardProps } from './Card';

const meta = {
  title: 'Data Display/Card',
  component: Card,
  args: { variant: 'outline', orientation: 'vertical', isPressable: false, isSelected: false },
  argTypes: {
    variant: { control: 'inline-radio', options: ['outline', 'filled', 'elevated'] },
    orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] },
  },
} satisfies Meta<typeof Card>;
export default meta;
type Story = StoryObj<typeof meta>;

function Travel({ href, actions = true, ...props }: CardProps & { href?: string; actions?: boolean }) {
  const horizontal = props.orientation === 'horizontal';
  return (
    <Card {...props} className={horizontal ? 'w-480' : 'w-320'}>
      <Card.Media className={horizontal ? 'w-160' : ''}>
        <Image src={placeholder} alt="" aspectRatio="16/9" radius="0" wrapperClassName={horizontal ? 'h-full' : ''} />
      </Card.Media>
      <Card.Body>
        <Card.Header
          title="Travel card"
          description="No fees abroad, 3 % cashback on hotels and flights."
          href={href}
        />
        {actions && (
          <Card.Footer>
            <Button size="sm" variant="secondary">
              Details
            </Button>
            <Button size="sm">Order</Button>
          </Card.Footer>
        )}
      </Card.Body>
    </Card>
  );
}

export const Playground: Story = { render: (args) => <Travel {...args} /> };

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-16 bg-primary p-16">
      {(['outline', 'filled', 'elevated'] as const).map((variant) => (
        <Travel key={variant} variant={variant} />
      ))}
    </div>
  ),
};

export const Horizontal: Story = { render: () => <Travel orientation="horizontal" actions={false} /> };

/** Whole card is a link: the title link covers it, the buttons stay separate focus stops. */
export const Pressable: Story = { render: () => <Travel isPressable href="#travel" actions={false} /> };

export const Selected: Story = { render: () => <Travel isSelected /> };
