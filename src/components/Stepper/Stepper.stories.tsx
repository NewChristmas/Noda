import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Stepper } from './Stepper';

const meta = {
  title: 'Navigation/Stepper',
  component: Stepper,
  args: { variant: 'full', orientation: 'horizontal', size: 'md', type: 'number', 'aria-label': 'Checkout steps' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['full', 'compact'] },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    type: { control: 'inline-radio', options: ['number', 'bullet'] },
    children: { control: false },
  },
  parameters: { layout: 'padded' },
  decorators: [
    (Story) => (
      <div className="max-w-640">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Stepper>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Stepper {...args}>
      <Stepper.Step status="complete" title="Personal details" description="Name and date of birth" />
      <Stepper.Step status="current" title="Address" description="Where to send the card" />
      <Stepper.Step status="upcoming" title="Payment" description="First top-up" />
      <Stepper.Step status="upcoming" title="Review" description="Check and sign" />
    </Stepper>
  ),
};

/** Compact, fully visible version for the docs Hero. */
export const Preview: Story = {
  args: { orientation: 'vertical' },
  render: (args) => (
    <Stepper {...args}>
      <Stepper.Step status="complete" title="Personal details" description="Name and date of birth" />
      <Stepper.Step status="current" title="Address" description="Where to send the card" />
      <Stepper.Step status="upcoming" title="Payment" description="First top-up" />
    </Stepper>
  ),
};

/** Test-only: runs the interaction of Playground; hidden from the sidebar and docs. */
export const PlaygroundInteraction: Story = {
  ...Playground,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('listitem')[1]).toHaveAttribute('aria-current', 'step');
  },
};

export const Vertical: Story = { ...Playground, args: { orientation: 'vertical' } };

export const Bullets: Story = { ...Playground, args: { type: 'bullet' } };

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-24">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Stepper key={size} {...args} size={size} aria-label={`Steps ${size}`}>
          <Stepper.Step status="complete" title="Account" />
          <Stepper.Step status="current" title="Profile" />
          <Stepper.Step status="upcoming" title="Done" />
        </Stepper>
      ))}
    </div>
  ),
};

/** On a phone: the current step, its number and a bar per step. */
export const Compact: Story = {
  render: () => (
    <div className="max-w-360">
      <Stepper variant="compact" aria-label="Sign-up steps">
        <Stepper.Step status="complete" title="Account" />
        <Stepper.Step status="current" title="Phone number" />
        <Stepper.Step status="upcoming" title="Passcode" />
        <Stepper.Step status="upcoming" title="Face ID" />
      </Stepper>
    </div>
  ),
};

/** The compact list still names every step for a screen reader. */
export const CompactInteraction: Story = {
  ...Compact,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Step 2 of 4')).toBeVisible();
    const steps = within(canvas.getByRole('list', { name: 'Sign-up steps' })).getAllByRole('listitem');
    await expect(steps.map((s) => s.textContent)).toEqual([
      'Account, Completed',
      'Phone number',
      'Passcode',
      'Face ID',
    ]);
    await expect(steps[1]).toHaveAttribute('aria-current', 'step');
  },
};

export const WithError: Story = {
  render: (args) => (
    <Stepper {...args} orientation="vertical">
      <Stepper.Step status="complete" title="Documents" description="Upload a passport scan" />
      <Stepper.Step status="error" title="Address" description="Proof of address is missing" />
      <Stepper.Step status="upcoming" title="Review" />
    </Stepper>
  ),
};

/** Completed steps may be links or buttons; later steps stay plain. */
export const ClickableSteps: Story = {
  render: (args) => (
    <Stepper {...args}>
      <Stepper.Step status="complete" title="Cart" href="#cart" />
      <Stepper.Step status="complete" title="Shipping" onPress={() => {}} />
      <Stepper.Step status="current" title="Payment" />
      <Stepper.Step status="upcoming" title="Review" />
    </Stepper>
  ),
};

/** The label is centred on the indicator, and the line keeps the same distance from both of its ends. */
export const AlignmentInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="flex w-[640px] flex-col gap-24">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Stepper key={size} size={size} aria-label={size}>
          <Stepper.Step status="complete" title="Recipient" />
          <Stepper.Step status="current" title="Amount" />
        </Stepper>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const size of ['sm', 'md', 'lg']) {
      const list = canvas.getByRole('list', { name: size });
      const [first, second] = [...list.children] as HTMLElement[];
      const box = (el: Element | null | undefined) => (el as Element).getBoundingClientRect();
      const circle = box(first.firstElementChild?.firstElementChild);
      const label = box(first.children[1].firstElementChild);
      const line = box(first.lastElementChild?.firstElementChild);
      await expect(Math.abs(label.top + label.height / 2 - circle.top - circle.height / 2)).toBeLessThan(1);
      await expect(Math.abs(line.left - label.right - (box(second).left - line.right))).toBeLessThan(1);
    }
  },
};
