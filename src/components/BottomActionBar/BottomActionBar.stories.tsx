import type { Meta, StoryObj } from '@storybook/react-vite';
import { BottomActionBar } from './BottomActionBar';
import { Button } from '../Button/Button';

const meta = {
  title: 'Buttons/Bottom Action Bar',
  component: BottomActionBar,
  args: { layout: 'single' },
  argTypes: { layout: { control: 'inline-radio', options: ['single', 'stacked', 'side-by-side'] } },
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <div className="flex h-480 w-375 flex-col overflow-auto border border-secondary bg-secondary">
      <div className="flex flex-col gap-8 p-16">
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} className="h-48 rounded-12 bg-primary" />
        ))}
      </div>
      <BottomActionBar {...args}>
        <Button size="lg">Continue</Button>
        {args.layout !== 'single' && (
          <Button size="lg" variant="secondary">
            Later
          </Button>
        )}
      </BottomActionBar>
    </div>
  ),
} satisfies Meta<typeof BottomActionBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Stacked: Story = { args: { layout: 'stacked' } };
export const SideBySide: Story = { args: { layout: 'side-by-side' } };
export const WithoutFade: Story = { args: { hideFade: true } };
