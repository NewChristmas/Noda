import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, long, popupFits, smallPhone } from '../../../.storybook/edge';
import { Button } from '../Button/Button';
import { Sheet } from './Sheet';

const meta = { title: 'Overlays/Sheet', tags: ['!dev', '!autodocs'] } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <Sheet isOpen detents={['large', 'medium']}>
        <Sheet.Header description={long.text}>{long.word}</Sheet.Header>
        <Sheet.Body>
          {Array.from({ length: 12 }, (_, i) => (
            <p key={i}>{i ? long.text : long.word + long.word}</p>
          ))}
        </Sheet.Body>
        <Sheet.Footer>
          <Button>{long.text}</Button>
          <Button variant="secondary">Cancel</Button>
        </Sheet.Footer>
      </Sheet>
    </Edge>
  ),
  play: async () => {
    await popupFits('dialog');
  },
};

/** One line of text, without a header, a footer and a handle. */
export const ShortOpenEdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <Sheet isOpen variant="inset" detents={['fit']} isDraggable={false} aria-label="Status">
        <Sheet.Body>Saved.</Sheet.Body>
      </Sheet>
    </Edge>
  ),
  play: async () => {
    await popupFits('dialog');
  },
};
