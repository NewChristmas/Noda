import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, long, popupFits, smallPhone } from '../../../.storybook/edge';
import { Button } from '../Button/Button';
import { Popconfirm } from './Popconfirm';

const meta = { title: 'Overlays/Popconfirm', tags: ['!dev', '!autodocs'] } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <Popconfirm
        defaultOpen
        placement="bottom"
        title={long.word + long.word}
        description={long.text}
        cancelText="Keep the scheduled payment"
        confirmText="Cancel the scheduled payment to the landlord"
      >
        <Button variant="secondary">Cancel payment</Button>
      </Popconfirm>
    </Edge>
  ),
  play: async () => {
    await popupFits('alertdialog');
  },
};
