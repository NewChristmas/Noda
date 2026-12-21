import type { Meta, StoryObj } from '@storybook/react-vite';
import { StackTrace, type StackFrame } from './StackTrace';
import { expect, userEvent, within } from 'storybook/test';

const error = "TypeError: Cannot read properties of undefined (reading 'total')";
const frames: StackFrame[] = [
  { fn: 'formatInvoice', file: 'app/lib/billing.ts', line: 42, column: 31, href: '#billing' },
  { fn: 'InvoiceRow', file: 'app/components/invoice-row.tsx', line: 18, column: 12, href: '#invoice-row' },
  {
    fn: 'renderWithHooks',
    file: 'node_modules/react-dom/cjs/react-dom.development.js',
    line: 14985,
    column: 18,
    href: '#a',
  },
  { fn: 'beginWork', file: 'node_modules/react-dom/cjs/react-dom.development.js', line: 19049, column: 16, href: '#b' },
  {
    fn: 'performUnitOfWork',
    file: 'node_modules/react-dom/cjs/react-dom.development.js',
    line: 22776,
    column: 12,
    href: '#c',
  },
  {
    fn: 'workLoopSync',
    file: 'node_modules/react-dom/cjs/react-dom.development.js',
    line: 22707,
    column: 5,
    href: '#d',
  },
];

const meta = {
  title: 'AI/Stack Trace',
  component: StackTrace,
  args: { error, frames, layout: 'list', defaultOpen: true },
  argTypes: { layout: { control: 'inline-radio', options: ['list', 'links'] }, frames: { control: false } },
  decorators: [
    (Story) => (
      <div className="w-384 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof StackTrace>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Collapsed: Story = { args: { defaultOpen: false } };

export const Links: Story = { args: { layout: 'links' } };

export const LinksWithFrameworkOpen: Story = {
  args: { layout: 'links' },
  render: (args) => <StackTrace {...args} frames={frames.slice(0, 3)} />,
};

export const StackTraceInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { defaultOpen: false },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const trigger = c.getAllByRole('button').find((b) => b.hasAttribute('aria-expanded'))!;
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  },
};
