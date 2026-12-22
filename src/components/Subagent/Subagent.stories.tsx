import type { Meta, StoryObj } from '@storybook/react-vite';
import { CheckCircle, CircleNotch, XCircle } from 'lucevias';
import { TraceIcon, TraceLine, TraceTitle } from '../Trace/Trace';
import { Terminal } from '../Terminal/Terminal';
import { Subagent } from './Subagent';

const task = 'Find out why image optimization reruns on every deploy.';
const result = 'The cache is keyed on the commit SHA.';
const cmd = 'sed -n 13,15p scripts/optimize-images.ts';
const grep = (
  <TraceLine>
    <TraceIcon>
      <CheckCircle />
    </TraceIcon>
    <TraceTitle>Ran grep -rn cacheKey scripts</TraceTitle>
  </TraceLine>
);

const meta = {
  title: 'AI/Subagent',
  component: Subagent,
  args: {
    status: 'complete',
    title: 'Ran the research agent',
    duration: '48s',
    model: 'anthropic/claude-sonnet-4.5',
    tools: ['runCommand'],
    task,
    result,
    defaultOpen: true,
    children: (
      <>
        {grep}
        <TraceLine>
          <TraceIcon>
            <CheckCircle />
          </TraceIcon>
          <TraceTitle>Ran {cmd}</TraceTitle>
        </TraceLine>
      </>
    ),
  },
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
} satisfies Meta<typeof Subagent>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Collapsed: Story = { args: { defaultOpen: false } };

export const Running: Story = {
  args: {
    status: 'running',
    title: 'Running the research agent',
    duration: undefined,
    result: undefined,
    children: (
      <>
        {grep}
        <TraceLine status="running">
          <TraceIcon>
            <CircleNotch className="animate-spin motion-reduce:animate-none" />
          </TraceIcon>
          <TraceTitle>Running {cmd}</TraceTitle>
        </TraceLine>
      </>
    ),
  },
};

export const Failed: Story = {
  args: {
    status: 'error',
    title: 'Failed to run the research agent',
    result: undefined,
    children: (
      <TraceLine status="error">
        <TraceIcon>
          <XCircle />
        </TraceIcon>
        <TraceTitle>Failed to run {cmd}</TraceTitle>
      </TraceLine>
    ),
  },
};

/** Preview: each tool call opens to its output. */
export const ToolCalls: Story = {
  args: {
    title: 'Ran the research subagent',
    duration: undefined,
    model: undefined,
    tools: undefined,
    task: undefined,
    result,
    children: (
      <>
        <Terminal
          icon={<CheckCircle />}
          title="Ran grep -rn cacheKey scripts"
          output="scripts/optimize-images.ts:14:  const cacheKey = process.env.COMMIT_SHA"
          defaultOpen
        />
        <Terminal
          icon={<CheckCircle />}
          title={`Ran ${cmd}`}
          output={
            'const cacheDir = ".next/cache/images"\nconst cacheKey = process.env.COMMIT_SHA\nconst cached = await restoreCache(cacheDir, cacheKey)'
          }
          defaultOpen
        />
        <Terminal icon={<CheckCircle />} title="Ran ls public/images | wc -l" output="1240" defaultOpen />
      </>
    ),
  },
};
