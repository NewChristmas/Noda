import type { ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Brain, CheckCircle, Circle, CircleNotch, Globe, Terminal, WarningCircle } from 'lucevias';
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
  type TraceStatus,
} from './Trace';

const meta = {
  title: 'AI/Trace',
  component: TraceLine,
  args: { status: 'complete' },
  argTypes: { status: { control: 'inline-radio', options: ['complete', 'running', 'error', 'pending'] } },
  decorators: [
    (Story) => (
      <div className="w-480 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TraceLine>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <TraceLine {...args}>
      <TraceIcon>
        <Terminal />
      </TraceIcon>
      <TraceTitle>Ran pnpm --version</TraceTitle>
      <TraceDescription>0.4s</TraceDescription>
    </TraceLine>
  ),
};

const statuses: [TraceStatus, string, typeof Terminal][] = [
  ['complete', 'Ran pnpm install', CheckCircle],
  ['error', 'Failed to run pnpm lint', WarningCircle],
  ['running', 'Running pnpm build', CircleNotch],
  ['pending', 'Run pnpm test', Circle],
];

const output = (children: ReactNode) => (
  <div className="rounded-12 border border-secondary bg-tertiary p-12 font-mono text-p2 text-primary">{children}</div>
);

export const Statuses: Story = {
  render: () => (
    <Trace>
      {statuses.map(([status, title, Icon]) => (
        <TraceLine key={status} status={status}>
          <TraceIcon>
            <Icon className={status === 'running' ? 'animate-spin motion-reduce:animate-none' : undefined} />
          </TraceIcon>
          <TraceTitle>{title}</TraceTitle>
        </TraceLine>
      ))}
    </Trace>
  ),
};

export const Collapsible: Story = {
  render: () => (
    <Trace>
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <Brain />
            </TraceIcon>
            <TraceTitle>Thought for 5s</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          {output(
            <>
              $ node --version
              <br />
              v24.18.0
            </>,
          )}
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  ),
};

export const WithDescription: Story = {
  render: () => (
    <Trace>
      <TraceLine>
        <TraceIcon>
          <Globe />
        </TraceIcon>
        <TraceTitle>Used 2 sources</TraceTitle>
        <TraceDescription>react.dev, github.com</TraceDescription>
      </TraceLine>
    </Trace>
  ),
};

const row = (icon: ReactNode, title: ReactNode, body: ReactNode, status?: TraceStatus, open?: boolean) => (
  <TraceCollapsible defaultOpen={open}>
    <TraceCollapsibleTrigger>
      <TraceLine status={status}>
        <TraceIcon>{icon}</TraceIcon>
        <TraceTitle>{title}</TraceTitle>
      </TraceLine>
    </TraceCollapsibleTrigger>
    <TraceCollapsibleContent>{body}</TraceCollapsibleContent>
  </TraceCollapsible>
);

/** Full example: every step expands, the error stays red including its caret. */
export const Example: Story = {
  render: () => (
    <Trace>
      {row(<CheckCircle />, 'Thought for 5s', 'Check the package version, then the last commit.')}
      {row(<Terminal />, 'Ran pnpm --version', output('10.4.1'))}
      {row(
        <Terminal />,
        'Ran git diff --stat HEAD~1 -- package.json pnpm-lock.yaml',
        output(
          <>
            package.json | 2 +-
            <br />1 file changed, 1 insertion(+), 1 deletion(-)
          </>,
        ),
        undefined,
        true,
      )}
      {row(
        <WarningCircle />,
        'Failed to run pnpm install --frozen-lockfile',
        output('ERR_PNPM_OUTDATED_LOCKFILE'),
        'error',
      )}
      {row(<Globe />, 'Used 2 sources', 'react.dev, github.com')}
    </Trace>
  ),
};
