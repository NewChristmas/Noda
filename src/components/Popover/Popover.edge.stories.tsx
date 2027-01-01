import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, long, popupFits, smallPhone } from '../../../.storybook/edge';
import { Button } from '../Button/Button';
import { Popover, PopoverTrigger } from './Popover';

const meta = { title: 'Overlays/Popover', tags: ['!dev', '!autodocs'] } satisfies Meta;
export default meta;

const words = long.word + long.word;

export const EdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <PopoverTrigger defaultOpen>
        <Button variant="secondary">Payment</Button>
        <Popover>
          <Popover.Header>{words}</Popover.Header>
          <Popover.Body>{words}</Popover.Body>
          <Popover.Body>{long.text}</Popover.Body>
          <Popover.Footer>
            <Button variant="secondary" size="sm">
              {long.label}
            </Button>
            <Button size="sm">{long.label}</Button>
          </Popover.Footer>
        </Popover>
      </PopoverTrigger>
    </Edge>
  ),
  play: async () => {
    await popupFits('dialog');
  },
};

/** Taller than the screen: the content scrolls inside. */
export const LongOpenEdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <PopoverTrigger defaultOpen>
        <Button variant="secondary">Payment</Button>
        <Popover aria-label="Payment history">
          <Popover.Body>
            {Array.from({ length: 12 }, (_, i) => (
              <p key={i}>{long.text}</p>
            ))}
          </Popover.Body>
        </Popover>
      </PopoverTrigger>
    </Edge>
  ),
  play: async () => {
    await popupFits('dialog');
  },
};
