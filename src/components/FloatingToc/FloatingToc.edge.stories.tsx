import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { Edge, fits, long, smallPhone } from '../../../.storybook/edge';
import { FloatingToc, type FloatingTocItem } from './FloatingToc';

const meta = { title: 'Navigation/Floating TOC', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const texts = ['Overview', long.label, long.word + long.word, long.text];
const many: FloatingTocItem[] = Array.from({ length: 48 }, (_, i) => ({
  id: `section-${i}`,
  label: texts[i % 4],
  level: ((i % 3) + 1) as 1 | 2 | 3,
}));

/** More sections than fit on the screen, with the list open. */
export const EdgeCases: Story = {
  parameters: smallPhone,
  // Pinned to the screen, not to the frame.
  play: async ({ canvasElement }) => {
    const list = canvasElement.querySelector('nav > :not([aria-hidden])')!;
    await waitFor(() => {
      const box = list.getBoundingClientRect();
      expect(box.top).toBeGreaterThanOrEqual(0);
      expect(box.bottom).toBeLessThanOrEqual(window.innerHeight);
      expect(list.scrollWidth).toBe(list.clientWidth);
      // Opens at the active section.
      const active = list.querySelector('[aria-current]')!.getBoundingClientRect();
      expect(active.top).toBeGreaterThanOrEqual(box.top);
      expect(active.bottom).toBeLessThanOrEqual(box.bottom);
    });
  },
  render: () => (
    <Edge>
      <div className="h-480">
        <FloatingToc items={many} activeId="section-40" defaultOpen triggerMode="press" />
      </div>
    </Edge>
  ),
};

/** Inside a low box, and with nothing to list. */
export const InsideBoxEdgeCases: Story = {
  render: () => (
    <Edge>
      {(['top', 'center', 'bottom'] as const).map((align) => (
        <div key={align} className="relative h-200 overflow-hidden rounded-16 border border-secondary">
          <FloatingToc
            items={many.slice(0, 20)}
            strategy="absolute"
            align={align}
            defaultOpen
            triggerMode="press"
            heading={long.label}
            aria-label={`Contents, ${align}`}
          />
        </div>
      ))}
      <div className="relative h-64">
        <FloatingToc items={[]} strategy="absolute" aria-label="Nothing to list" />
      </div>
    </Edge>
  ),
};
