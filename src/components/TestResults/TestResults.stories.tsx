import type { Meta, StoryObj } from '@storybook/react-vite';
import { Test, TestResults, TestSuite } from './TestResults';

const meta = {
  title: 'AI/Test Results',
  component: TestResults,
  args: { status: 'error', summary: 'Ran 8 tests, 2 failed, 1 skipped', defaultOpen: true },
  argTypes: {
    status: { control: 'inline-radio', options: ['complete', 'running', 'error'] },
    open: { control: 'boolean' },
  },
  decorators: [
    (Story) => (
      <div className="w-384 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TestResults>;
export default meta;
type Story = StoryObj<typeof meta>;

const suites = (
  <>
    <TestSuite name="auth.test.ts, 3 tests">
      <Test name="logs in with valid credentials" />
      <Test name="rejects an invalid password" />
      <Test name="refreshes an expired token" />
    </TestSuite>
    <TestSuite name="user-api.test.ts, 3 tests, 1 failed, 1 skipped" status="error" defaultOpen>
      <Test name="creates a user" />
      <Test
        status="failed"
        name="updates a user profile"
        defaultOpen
        error={'Expected status 200, received 500\n\n  at Object.<anonymous> (src/user-api.test.ts:45:12)'}
      />
      <Test status="skipped" name="Skipped deletes a user" />
    </TestSuite>
    <TestSuite name="db.test.ts, 2 tests, 1 failed" status="error" defaultOpen>
      <Test name="connects to the database" />
      <Test
        status="failed"
        name="times out a slow query"
        defaultOpen
        error={'Exceeded timeout of 5000 ms for a test.\n\n  at Object.<anonymous> (src/db.test.ts:22:3)'}
      />
    </TestSuite>
  </>
);

export const Playground: Story = { render: (args) => <TestResults {...args}>{suites}</TestResults> };

export const Passed: Story = {
  render: (args) => (
    <TestResults {...args} status="complete" summary="Ran 3 tests">
      <TestSuite name="cart.test.ts, 3 tests">
        <Test name="adds an item" />
        <Test name="removes an item" />
        <Test name="applies a discount code" />
      </TestSuite>
    </TestResults>
  ),
};

export const Running: Story = { args: { status: 'running', summary: 'Running pnpm test' } };

export const Collapsed: Story = { args: { defaultOpen: false }, render: Playground.render };

/** Preview. */
export const Checkout: Story = {
  args: { summary: 'Ran 5 tests, 1 failed' },
  render: (args) => (
    <TestResults {...args}>
      <TestSuite name="cart.test.ts, 3 tests" defaultOpen>
        <Test name="adds an item" />
        <Test name="removes an item" />
        <Test name="applies a discount code" />
      </TestSuite>
      <TestSuite name="payment.test.ts, 2 tests, 1 failed" status="error" defaultOpen>
        <Test name="charges the saved card" />
        <Test
          status="failed"
          name="retries a declined card"
          defaultOpen
          error={'Expected 2 charge attempts, received 1\n\n  at Object.<anonymous> (src/payment.test.ts:58:22)'}
        />
      </TestSuite>
    </TestResults>
  ),
};
