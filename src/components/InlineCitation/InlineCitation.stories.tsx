import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { opened } from '../../../.storybook/opened';
import { ChatSources } from '../ChatSource/ChatSource';
import { InlineCitationGroup } from './citations';
import { InlineCitation, type InlineCitationSource } from './InlineCitation';

const streaming: InlineCitationSource = {
  url: 'https://nextjs.org/docs/app/getting-started/linking-and-navigating',
  title: 'Linking and Navigating',
  description: 'How the App Router streams a route to the browser.',
};

const suspense: InlineCitationSource = {
  url: 'https://react.dev/reference/react/Suspense',
  title: 'Suspense',
  quote:
    'React will display your loading fallback until all the code and data needed by the children has been loaded. When the data is ready, React switches to the content without another request.',
};
const chunked: InlineCitationSource = {
  url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Transfer-Encoding',
  title: 'Transfer-Encoding',
  quote: 'Chunked encoding is useful when larger amounts of data are sent and the total size is not known in advance.',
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

/**
 * The sentence goes inside the citation and the sources under the answer. Point at a citation: its sentence and its source are
 * highlighted. Point at a source: every sentence that relies on it is. A press on a citation shows the whole quote.
 * `ChatMessage` connects them by itself, elsewhere `InlineCitationGroup` does.
 */
export const CitedAnswer: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 420 } } },
  decorators: [
    (Story) => (
      <div className="w-480 max-w-full">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <InlineCitationGroup>
      <div className="flex flex-col gap-16 text-p2 text-primary">
        <p className="m-0">
          <InlineCitation source={suspense}>
            Wrap a slow part of the page in a Suspense boundary, and React shows the fallback until its data is ready.
          </InlineCitation>{' '}
          <InlineCitation source={chunked}>
            The rest arrives in the same response, piece by piece, so the browser makes no extra request.
          </InlineCitation>
        </p>
        <p className="m-0">
          Start with the slowest block.{' '}
          <InlineCitation source={suspense}>
            Boundaries can be nested, and each one has its own fallback.
          </InlineCitation>
        </p>
        <ChatSources
          defaultExpanded
          sources={[
            { title: 'react.dev', href: suspense.url, pageTitle: suspense.title },
            { title: 'developer.mozilla.org', href: chunked.url, pageTitle: chunked.title },
          ]}
        />
      </div>
    </InlineCitationGroup>
  ),
};

/** The card after a press, with the whole quote. */
export const QuoteOpen: Story = {
  args: { source: suspense, children: 'React shows the fallback until the data is ready.' },
  parameters: { docs: { story: { inline: false, iframeHeight: 320 } } },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'react.dev' }));
    await opened('dialog', 'Suspense');
  },
};

/** Test-only: a citation is no higher than a line of text and does not push the lines apart. */
export const LineHeightInteraction: Story = {
  ...CitedAnswer,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    for (const p of canvasElement.querySelectorAll('p')) {
      const line = Number.parseFloat(getComputedStyle(p).lineHeight);
      await expect(p.getBoundingClientRect().height % line).toBeCloseTo(0, 1);
      for (const button of p.querySelectorAll('button')) {
        const box = button.getBoundingClientRect();
        await expect(box.height).toBeLessThanOrEqual(line);
        // Inside its own line: the lines start at the top of the paragraph, one after another.
        const top = (box.top - p.getBoundingClientRect().top) % line;
        await expect(Math.min(top, line - top)).toBeLessThanOrEqual(1);
        // The pressable zone is 24 px all the same.
        const middle = box.top + box.height / 2;
        for (const y of [middle - 11.5, middle + 11.5]) {
          await expect(document.elementFromPoint(box.left + box.width / 2, y)).toBe(button);
        }
      }
    }
  },
};

const lit = (root: HTMLElement) =>
  [...root.querySelectorAll('[data-highlighted]')].map((el) => el.textContent?.slice(0, 10));

/** Test-only: what is highlighted together, from both sides. */
export const HighlightInteraction: Story = {
  ...CitedAnswer,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(lit(canvasElement)).toEqual([]);

    await userEvent.tab();
    await expect(canvas.getAllByRole('button', { name: 'react.dev' })[0]).toHaveFocus();
    await opened('dialog', 'Suspense');
    // Its own sentence and the source, not the other sentence from the same page.
    await expect(lit(canvasElement)).toEqual(['Wrap a slo', 'rreact.dev']);

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(lit(canvasElement)).toEqual([]));

    await userEvent.hover(canvas.getByRole('link', { name: 'Source: react.dev' }));
    await waitFor(() => expect(lit(canvasElement)).toEqual(['Wrap a slo', 'Boundaries']));
    await userEvent.unhover(canvas.getByRole('link', { name: 'Source: react.dev' }));
    await waitFor(() => expect(lit(canvasElement)).toEqual([]));

    // A closed list shows it on its button.
    const list = canvas.getByRole('button', { name: '2 sources' });
    const plain = getComputedStyle(list).color;
    await userEvent.click(list);
    await userEvent.hover(canvas.getByRole('button', { name: 'developer.mozilla.org' }));
    await waitFor(() => expect(getComputedStyle(list).color).not.toBe(plain));
  },
};

/** Test-only: a press keeps the card open with the whole quote, Escape brings the focus back. */
export const QuoteInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { source: suspense, children: 'React shows the fallback.', onOpenChange: fn() },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button', { name: 'react.dev' });
    await userEvent.tab();
    const preview = await opened('dialog', 'Suspense');
    await expect(button).toHaveFocus();
    const short = preview.getBoundingClientRect().height;

    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(screen.getByRole('dialog', { name: 'Suspense' })).toContainElement(document.activeElement as HTMLElement),
    );
    await expect(screen.getAllByRole('dialog')).toHaveLength(1);
    await expect((await opened('dialog')).getBoundingClientRect().height).toBeGreaterThan(short);
    await userEvent.tab();
    await expect(screen.getByRole('link', { name: /react\.dev/ })).toHaveFocus();
    await expect(args.onOpenChange).toHaveBeenCalledTimes(1);

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(button).toHaveFocus());
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
    await expect(args.onOpenChange).toHaveBeenCalledTimes(2);

    // With the pointer: the card stays when the pointer goes away, and a press outside closes it.
    await userEvent.click(button);
    await opened('dialog', 'Suspense');
    await userEvent.unhover(button);
    await new Promise((r) => setTimeout(r, 300));
    await expect(screen.getByRole('dialog')).toHaveTextContent('without another request');
    await userEvent.click(document.body);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  },
};
