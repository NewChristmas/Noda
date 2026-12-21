import type { Meta, StoryObj } from '@storybook/react-vite';
import { Terminal } from './Terminal';

const build = `> acme-chat@0.1.0 build
> next build

   ▲ Next.js 16.3.0
   Creating an optimized production build ...
 ✓ Compiled successfully in 4.2s
 ✓ Generating static pages (12/12)

Route (app)                Size  First Load JS
┌ ○ /                     1.9 kB       112 kB
└ ƒ /api/chat              141 B       102 kB`;

const lint = `> acme-chat@0.1.0 lint
> eslint .

app/api/chat/route.ts
  14:7  error  'model' is assigned a value but never used  no-unused-vars

components/chat.tsx
  42:5  error  React Hook useEffect has a missing dependency: 'messages'  react-hooks/exhaustive-deps

✖ 2 problems (2 errors, 0 warnings)

 ELIFECYCLE  Command failed with exit code 1.`;

const meta = {
  title: 'AI/Terminal',
  component: Terminal,
  args: { title: 'Ran pnpm build', output: build, status: 'complete', defaultOpen: true },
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
} satisfies Meta<typeof Terminal>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Collapsed: Story = { args: { defaultOpen: false } };

export const Running: Story = {
  args: { status: 'running', title: 'Running pnpm build', output: build.split('\n').slice(0, 5).join('\n') },
};

export const Failed: Story = { args: { status: 'error', title: 'pnpm lint exited with code 1', output: lint } };

/** Preview: three commands in one list, opened. */
export const MultipleCommands: Story = {
  render: () => (
    <div className="flex flex-col gap-8">
      <Terminal title="Ran pnpm lint" output={'> acme-chat@0.1.0 lint\n> eslint .'} defaultOpen />
      <Terminal
        title="Ran pnpm test"
        output={
          '> acme-chat@0.1.0 test\n> vitest run\n\n ✓ lib/ai.test.ts (6 tests) 41ms\n ✓ components/chat.test.tsx (9 tests) 212ms\n\n Test Files  2 passed (2)\n      Tests  15 passed (15)'
        }
        defaultOpen
      />
      <Terminal title="Ran pnpm build" output={build} defaultOpen />
    </div>
  ),
};

/** Exit Code: a command without output is a plain line; a non-zero exit code is `status="error"`. */
export const ExitCode: Story = {
  render: () => (
    <div className="flex flex-col gap-8">
      <Terminal title="Ran pnpm install" />
      <Terminal status="error" title="pnpm lint exited with code 1" output={lint} defaultOpen />
    </div>
  ),
};
