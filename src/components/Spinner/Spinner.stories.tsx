import type { Meta, StoryObj } from '@storybook/react-vite';
import { Spinner, type SpinnerColor, type SpinnerSize } from './Spinner';
import { Button } from '../Button/Button';

const meta = {
  title: 'Feedback/Spinner',
  component: Spinner,
  args: { size: 'md', color: 'accent', 'aria-label': 'Loading invoices' },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'xl'] },
    color: { control: 'select', options: ['current', 'accent', 'success', 'warning', 'danger'] },
  },
} satisfies Meta<typeof Spinner>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-24">
      {(['sm', 'md', 'lg', 'xl'] as SpinnerSize[]).map((size) => (
        <Spinner key={size} size={size} color="accent" aria-label={`Loading ${size}`} />
      ))}
    </div>
  ),
};

export const Colors: Story = {
  render: () => (
    <div className="flex items-center gap-24">
      {(['current', 'accent', 'success', 'warning', 'danger'] as SpinnerColor[]).map((color) => (
        <Spinner key={color} color={color} aria-label={`Loading ${color}`} />
      ))}
    </div>
  ),
};

export const InButton: Story = { render: () => <Button isPending>Saving</Button> };
