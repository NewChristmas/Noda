import type { Meta, StoryObj } from '@storybook/react-vite';
import { InlineCitation, type InlineCitationSource } from './InlineCitation';

const streaming: InlineCitationSource = {
  url: 'https://nextjs.org/docs/app/getting-started/linking-and-navigating',
  title: 'Linking and Navigating',
  description: 'How the App Router streams a route to the browser.',
};

const meta = {
  title: 'AI/Inline Citation',
  component: InlineCitation,
  args: { source: streaming },
  decorators: [
    (Story) => (
      <div className="flex min-h-200 items-start justify-center p-32">
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { story: { inline: false, iframeHeight: 240 } } },
} satisfies Meta<typeof InlineCitation>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Open on render, for docs and visual tests. */
export const Open: Story = { args: { defaultOpen: true } };

/** Preview: five citations in three paragraphs. */
const src = (url: string, title: string): InlineCitationSource => ({ url, title });
const nextjs = src('https://nextjs.org/docs/app/getting-started/linking-and-navigating', 'Linking and Navigating');
const react = src('https://react.dev/reference/react/Suspense', 'Suspense');
const mdn = src('https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Transfer-Encoding', 'Transfer-Encoding');

export const InText: Story = {
  decorators: [
    (Story) => (
      <div className="flex w-480 max-w-full flex-col gap-16 text-p2 text-primary">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <>
      <p className="m-0">
        Next.js streams a route in chunks, so the page shows up before every request finishes.{' '}
        <InlineCitation source={nextjs} />
      </p>
      <p className="m-0">
        Wrap a slow part of the page in a Suspense boundary and React sends the fallback first. When the data resolves,
        the finished HTML streams into the same response and replaces the fallback, with no extra request from the
        browser. <InlineCitation source={react} /> Server Components help here, because their code never ships to the
        browser. <InlineCitation source={react} />
      </p>
      <p className="m-0">
        A loading.tsx file does the same for a whole route segment. <InlineCitation source={nextjs} /> It all runs over
        chunked transfer encoding, so there is nothing extra to set up. <InlineCitation source={mdn} />
      </p>
    </>
  ),
};
