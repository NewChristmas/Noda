import type { Meta, StoryObj } from '@storybook/react-vite';
import { Plan, PlanStep } from './Plan';

const meta = {
  title: 'AI/Plan',
  component: Plan,
  args: { title: 'Plan: migrate to Base UI', status: 'running', defaultOpen: true },
  argTypes: {
    status: { control: 'inline-radio', options: ['running', 'complete'] },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="w-480 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Plan>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Plan {...args}>
      <PlanStep>Install @base-ui/react</PlanStep>
      <PlanStep>Replace the old primitives</PlanStep>
      <PlanStep status="running">Rename asChild to render</PlanStep>
      <PlanStep status="pending">Run the type checker</PlanStep>
    </Plan>
  ),
};

export const WithDetails: Story = {
  args: { title: 'Plan: add dark mode', status: undefined },
  render: (args) => (
    <Plan
      {...args}
      details="Store the theme in a cookie so the server renders the right one and the page does not flash on load."
    >
      <PlanStep>Add a dark variant to the theme tokens</PlanStep>
      <PlanStep status="pending">Read the theme from a cookie on the server</PlanStep>
      <PlanStep status="pending">Add a toggle to the settings page</PlanStep>
      <PlanStep status="pending">Check contrast on the charts</PlanStep>
    </Plan>
  ),
};

export const Complete: Story = {
  args: { status: 'complete' },
  render: (args) => (
    <Plan {...args}>
      <PlanStep>Install @base-ui/react</PlanStep>
      <PlanStep>Replace the old primitives</PlanStep>
      <PlanStep>Rename asChild to render</PlanStep>
      <PlanStep>Run the type checker</PlanStep>
    </Plan>
  ),
};

export const Collapsed: Story = { args: { defaultOpen: false }, render: Playground.render };
