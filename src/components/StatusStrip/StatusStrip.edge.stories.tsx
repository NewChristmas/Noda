import type { Meta, StoryObj } from '@storybook/react-vite';
import { screen, userEvent, waitFor, expect } from 'storybook/test';
import { Edge, fits, long, overflowing, smallPhone } from '../../../.storybook/edge';
import { StatusStrip, type StatusStripItem, type StatusStripStatus } from './StatusStrip';

const meta = { title: 'Data Display/Status Strip', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

const all = (count: number, status: StatusStripStatus): StatusStripItem[] =>
  Array.from({ length: count }, (_, i) => ({ name: `Day ${i + 1}`, status }));

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <StatusStrip label="Nothing yet" data={[]} />
      <StatusStrip label="One day" data={all(1, 'down')} uptime={0} responseTime={0} />
      <StatusStrip label="Not measured" data={all(7, 'none')} startLabel="A week ago" />
      <StatusStrip label="Only failures" data={all(30, 'down')} uptime={0.99996} endLabel="Today" />
      <StatusStrip label="A year" data={all(365, 'degraded')} uptime={0.5} />
      <StatusStrip
        label={long.word + long.word}
        data={all(90, 'up')}
        uptime={0.9987}
        responseTime={1_248_000}
        startLabel={long.label}
        endLabel={long.word}
        defaultExpanded
      >
        <StatusStrip label={long.text} data={all(90, 'up')} uptime={1} responseTime={240} />
        <StatusStrip label="Parts of a part" data={all(90, 'up')} defaultExpanded>
          <StatusStrip label={long.word + long.word} data={all(90, 'up')} />
        </StatusStrip>
      </StatusStrip>
    </Edge>
  ),
};

/** The tooltip of the last bar, with a text that does not fit in a line. */
export const OpenEdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <StatusStrip
        label="Payments"
        data={[...all(29, 'up'), { name: long.label, status: 'down', uptime: 0.9708, detail: long.text + long.word }]}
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
