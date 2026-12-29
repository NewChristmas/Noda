import type { Meta, StoryObj } from '@storybook/react-vite';
import { EmptyState, type EmptyStateVariant } from './EmptyState';
import { Button } from '../Button/Button';

const meta = {
  title: 'Feedback/Empty State',
  component: EmptyState,
  args: {
    variant: 'no-data',
    size: 'md',
    surface: 'none',
    title: 'No payments yet',
    description: 'Payments you make will appear here.',
    actions: <Button>Make a payment</Button>,
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['no-data', 'no-results', 'error', 'offline', 'no-access', 'first-use', 'success'],
    },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'fullscreen'] },
    surface: { control: 'inline-radio', options: ['none', 'outline', 'background'] },
    titleLevel: { control: { type: 'number', min: 1, max: 6 } },
    actions: { control: false },
    media: { control: false },
  },
} satisfies Meta<typeof EmptyState>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const types: Record<EmptyStateVariant, [string, string, string]> = {
  'no-data': ['No payments yet', 'Payments you make will appear here.', 'Make a payment'],
  'no-results': ['Nothing found', 'Try another name or remove the filters.', 'Clear filters'],
  error: ['Couldn’t load payments', 'Something went wrong on our side. Try again in a minute.', 'Try again'],
  offline: ['No connection', 'Check the internet and try again.', 'Retry'],
  'no-access': ['No access', 'Ask the account owner to give you access.', 'Request access'],
  'first-use': ['Create your first budget', 'Budgets show where your money goes each month.', 'Create budget'],
  success: ['Payment sent', 'Coffee Lab will get $12.40 in a minute.', 'Done'],
};

export const Types: Story = {
  render: () => (
    <div className="grid grid-cols-3 gap-24">
      {(Object.keys(types) as EmptyStateVariant[]).map((variant) => (
        <EmptyState
          key={variant}
          variant={variant}
          size="sm"
          surface="outline"
          title={types[variant][0]}
          description={types[variant][1]}
          actions={<Button size="sm">{types[variant][2]}</Button>}
        />
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-start gap-24">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <EmptyState
          key={size}
          size={size}
          surface="background"
          title="No payments yet"
          description="Payments you make will appear here."
          actions={<Button size={size === 'sm' ? 'sm' : 'md'}>Make a payment</Button>}
        />
      ))}
    </div>
  ),
};

export const TwoActions: Story = {
  args: {
    variant: 'first-use',
    surface: 'outline',
    title: 'Create your first budget',
    description: 'Budgets show where your money goes each month.',
    actions: (
      <>
        <Button variant="ghost">Learn more</Button>
        <Button>Create budget</Button>
      </>
    ),
  },
};

export const CustomMedia: Story = {
  args: {
    media: (
      <EmptyState.Media>
        <span className="flex size-56 items-center justify-center rounded-full bg-tertiary text-p2 font-medium text-primary">
          AK
        </span>
      </EmptyState.Media>
    ),
  },
};

export const Fullscreen: Story = {
  parameters: { layout: 'centered' },
  render: () => (
    <div className="flex h-667 w-375 max-w-full flex-col rounded-24 bg-secondary">
      <EmptyState
        variant="success"
        size="fullscreen"
        title="Payment sent"
        description="Coffee Lab will get $12.40 in a minute."
        actions={
          <>
            <Button>Done</Button>
            <Button variant="ghost">View receipt</Button>
          </>
        }
      />
    </div>
  ),
};
