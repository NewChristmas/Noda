import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowUpRight, Globe } from 'lucevias';
import { CodeBlock } from '../CodeBlock/CodeBlock';
import { Trace, TraceIcon, TraceLine, TraceTitle } from '../Trace/Trace';
import {
  ChainOfThought,
  ChainOfThoughtSearchResult,
  ChainOfThoughtSearchResults,
  ChainOfThoughtStep,
} from './ChainOfThought';
import { expect, userEvent, within, waitFor } from 'storybook/test';

const meta = {
  title: 'AI/Chain of Thought',
  component: ChainOfThought,
  args: { title: 'Researched in 3 steps', defaultOpen: true },
  argTypes: {
    status: { control: 'inline-radio', options: ['complete', 'running', 'error'] },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="w-480 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ChainOfThought>;
export default meta;
type Story = StoryObj<typeof meta>;

const log = 'install    41s\ncompile    38s\nimages   3m 52s';
const hosts = ['react.dev', 'github.com', 'nextjs.org'];
const files = ['next.config.ts', 'scripts/optimize-images.ts'];

const WebLink = ({ title }: { title: string }) => (
  <a href="https://nextjs.org" target="_blank" rel="noreferrer">
    <TraceLine>
      <TraceIcon>
        <Globe />
      </TraceIcon>
      <TraceTitle>
        {title}
        <span className="sr-only"> (opens in a new tab)</span>
      </TraceTitle>
      <TraceIcon>
        <ArrowUpRight />
      </TraceIcon>
    </TraceLine>
  </a>
);

/** Preview: a build log, web results as links, and files as badges. */
const Steps = () => (
  <>
    <ChainOfThoughtStep title="Read the build log for dpl_8Kx2" defaultOpen>
      <CodeBlock code={log} header={false} copyButton={false} />
    </ChainOfThoughtStep>
    <ChainOfThoughtStep title="Searched the web for next.js image cache key" defaultOpen>
      <Trace>
        <WebLink title="Image component | nextjs.org" />
        <WebLink title="Build cache | vercel.com" />
      </Trace>
    </ChainOfThoughtStep>
    <ChainOfThoughtStep title="Searched the code for cacheKey" defaultOpen>
      <ChainOfThoughtSearchResults>
        {files.map((f) => (
          <ChainOfThoughtSearchResult key={f} className="font-code">
            {f}
          </ChainOfThoughtSearchResult>
        ))}
      </ChainOfThoughtSearchResults>
    </ChainOfThoughtStep>
  </>
);

export const Playground: Story = {
  render: (args) => (
    <ChainOfThought {...args}>
      <Steps />
    </ChainOfThought>
  ),
};

export const Collapsed: Story = {
  args: { defaultOpen: false },
  render: (args) => (
    <ChainOfThought {...args}>
      <Steps />
    </ChainOfThought>
  ),
};

export const Running: Story = {
  args: { status: 'running', title: 'Researching' },
  render: (args) => (
    <ChainOfThought {...args}>
      <ChainOfThoughtStep title="Read the build log for dpl_8Kx2" />
      <ChainOfThoughtStep status="running" title="Searching the code for cacheKey" />
      <ChainOfThoughtStep status="pending" title="Search the web for cacheKey" />
    </ChainOfThought>
  ),
};

export const WithError: Story = {
  args: { status: 'error', title: 'Researched in 2 steps' },
  render: (args) => (
    <ChainOfThought {...args}>
      <ChainOfThoughtStep title="Read the build log for dpl_8Kx2" />
      <ChainOfThoughtStep status="error" title="Failed to search the web for cacheKey" />
    </ChainOfThought>
  ),
};

/** Search results: one Badge per hostname inside a step. */
export const SearchResults: Story = {
  args: { title: 'Researched in 1 step' },
  render: (args) => (
    <ChainOfThought {...args}>
      <ChainOfThoughtStep title="Searched the web for cacheKey" defaultOpen>
        <ChainOfThoughtSearchResults>
          {hosts.map((h) => (
            <ChainOfThoughtSearchResult key={h}>{h}</ChainOfThoughtSearchResult>
          ))}
        </ChainOfThoughtSearchResults>
      </ChainOfThoughtStep>
    </ChainOfThought>
  ),
};

/** Controlled: the summary stays open while the steps run. */
export const Controlled: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <ChainOfThought
        open={open}
        onOpenChange={setOpen}
        title={open ? 'Researching' : 'Researched in 3 steps'}
        status={open ? 'running' : undefined}
      >
        <Steps />
      </ChainOfThought>
    );
  },
};

export const ChainOfThoughtInteraction: Story = {
  ...Playground,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: /Researched in 3 steps/ });
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    // Hidden once the closing motion ends; until then its links are still in the page.
    const panel = document.getElementById(trigger.getAttribute('aria-controls') as string);
    await waitFor(() => expect(panel).not.toBeVisible());
  },
};
