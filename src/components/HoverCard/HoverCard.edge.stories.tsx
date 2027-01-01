import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, long, popupFits, smallPhone } from '../../../.storybook/edge';
import { Button } from '../Button/Button';
import { HoverCard } from './HoverCard';

const meta = { title: 'Overlays/Hover Card', tags: ['!dev', '!autodocs'] } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <HoverCard isOpen>
        <Button variant="secondary">Payment</Button>
        <HoverCard.Content>
          <p className="m-0 text-p2 text-secondary">{long.text}</p>
          <p className="m-0 text-p2 text-secondary">{long.word + long.word}</p>
        </HoverCard.Content>
      </HoverCard>
    </Edge>
  ),
  play: async () => {
    await popupFits('dialog');
  },
};
