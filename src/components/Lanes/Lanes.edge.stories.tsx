import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, userEvent, waitFor } from 'storybook/test';
import { Edge, fits, long, overflowing, smallPhone } from '../../../.storybook/edge';
import { Lanes, type LanesItem } from './Lanes';

const meta = { title: 'AI/Lanes', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

const start = Date.UTC(2027, 0, 4, 10);
const minute = 60_000;
const now = start + 40 * minute;
const same = { now, timeZone: 'UTC' };

const many: LanesItem[] = Array.from({ length: 60 }, (_, i) => ({
  id: `call-${i}`,
  label: `Call ${i + 1}`,
  start: start + i * minute,
  end: start + (i + 0.5) * minute,
}));

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Lanes aria-label="Nobody" lanes={[]} />
      <Lanes aria-label="No work" {...same} lanes={[{ id: 'a', name: 'Writer', items: [] }]} />
      <Lanes
        aria-label="One moment"
        {...same}
        lanes={[{ id: 'a', name: 'Writer', items: [{ id: 'moment', label: 'Saved', start, end: start }] }]}
      />
      <Lanes aria-label="Short calls" {...same} lanes={[{ id: 'a', name: 'Searcher', items: many }]} />
      <Lanes
        aria-label="Goes on outside the axis"
        {...same}
        start={start + 10 * minute}
        end={start + 50 * minute}
        handoffs={[
          { from: 'before', to: 'through' },
          { from: 'through', to: 'missing' },
        ]}
        lanes={[
          {
            id: 'a',
            name: long.word + long.word,
            items: [
              { id: 'before', label: 'Before the axis', start, end: start + 5 * minute },
              { id: 'through', label: long.text, start, end: start + 90 * minute },
            ],
          },
          {
            id: 'b',
            name: long.label,
            items: [{ id: 'early', label: 'Ends before it starts', start: now, end: start }],
          },
        ]}
      />
      <Lanes
        aria-label="A century"
        {...same}
        lanes={[
          {
            id: 'a',
            name: 'Archive',
            items: [{ id: 'old', label: 'Newspapers', start: Date.UTC(1927, 0, 1), end: Date.UTC(2027, 0, 1) }],
          },
        ]}
      />
    </Edge>
  ),
};

/** The tooltip with a text that does not fit in a line. */
export const OpenEdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <Lanes
        aria-label="Long texts"
        {...same}
        lanes={[
          {
            id: 'a',
            name: long.label,
            items: [{ id: 'long', label: long.label, start, status: 'waiting', detail: long.text + long.word }],
          },
        ]}
      />
    </Edge>
  ),
  play: async () => {
    await userEvent.tab();
    const tooltip = await screen.findByRole('tooltip');
    await waitFor(() => {
      const box = tooltip.getBoundingClientRect();
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(document.documentElement.clientWidth);
      expect(overflowing(tooltip)).toEqual([]);
    });
  },
};
