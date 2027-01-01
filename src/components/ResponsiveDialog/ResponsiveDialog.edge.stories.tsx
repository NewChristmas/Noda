import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, long, popupFits, smallPhone } from '../../../.storybook/edge';
import { Button } from '../Button/Button';
import { ResponsiveDialog } from './ResponsiveDialog';

const meta = { title: 'Overlays/Responsive Dialog', tags: ['!dev', '!autodocs'] } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <ResponsiveDialog
        isOpen
        title={long.word}
        description={long.text}
        footer={
          <>
            <Button variant="secondary">Save as a template</Button>
            <Button>Confirm the transfer</Button>
          </>
        }
      >
        {Array.from({ length: 12 }, (_, i) => (
          <p key={i}>{i ? long.text : long.word + long.word}</p>
        ))}
      </ResponsiveDialog>
    </Edge>
  ),
  play: async () => {
    await popupFits('dialog');
  },
};

export const DrawerOpenEdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <ResponsiveDialog
        isOpen
        desktop="drawer"
        title={long.label}
        description={long.word}
        footer={<Button>{long.text}</Button>}
      >
        {Array.from({ length: 12 }, (_, i) => (
          <p key={i}>{i ? long.text : long.word + long.word}</p>
        ))}
      </ResponsiveDialog>
    </Edge>
  ),
  play: async () => {
    await popupFits('dialog');
  },
};
