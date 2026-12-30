import type { Meta, StoryObj } from '@storybook/react-vite';
import { BottomActionBar } from './BottomActionBar';
import { Button } from '../Button/Button';
import { Scroll } from '../Scroll/Scroll';

const details = [
  ['Recipient', 'Maria Sokolova'],
  ['Bank', 'Perfect Bank'],
  ['Account', '•• 1029'],
  ['Amount', '$120.00'],
  ['Fee', '$0.00'],
  ['From', 'Main account •• 4821'],
  ['Comment', 'Dinner on Friday'],
  ['Arrives', 'Within a minute'],
  ['Receipt', 'aleksey@example.com'],
];

const meta = {
  title: 'Buttons/Bottom Action Bar',
  component: BottomActionBar,
  args: { layout: 'single' },
  argTypes: { layout: { control: 'inline-radio', options: ['single', 'stacked', 'side-by-side'] } },
  parameters: { layout: 'centered' },
  render: (args) => (
    <Scroll inset={16} aria-label="Transfer" className="h-480 w-375 max-w-full rounded-24 bg-secondary">
      <div className="flex flex-col gap-8 p-16">
        {details.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-16 rounded-16 bg-primary p-16 text-p2">
            <span className="text-secondary">{label}</span>
            <span className="font-medium text-primary">{value}</span>
          </div>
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
    </Scroll>
  ),
} satisfies Meta<typeof BottomActionBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Stacked: Story = { args: { layout: 'stacked' } };
export const SideBySide: Story = { args: { layout: 'side-by-side' } };
export const WithoutFade: Story = { args: { hideFade: true } };
