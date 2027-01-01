import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, long, popupFits, smallPhone } from '../../../.storybook/edge';
import { Button } from '../Button/Button';
import { Drawer, DrawerBody, DrawerFooter, DrawerHeader } from './Drawer';

const meta = { title: 'Overlays/Drawer', tags: ['!dev', '!autodocs'] } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <Drawer isOpen size="lg">
        <DrawerHeader description={long.text}>{long.word}</DrawerHeader>
        <DrawerBody>
          {Array.from({ length: 12 }, (_, i) => (
            <p key={i}>{i ? long.text : long.word + long.word}</p>
          ))}
        </DrawerBody>
        <DrawerFooter>
          <Button variant="secondary">Save as a template</Button>
          <Button>Confirm the transfer</Button>
        </DrawerFooter>
      </Drawer>
    </Edge>
  ),
  play: async () => {
    await popupFits('dialog');
  },
};

/** Without a header and a footer, with one line of text. */
export const ShortOpenEdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <Drawer isOpen size="sm" placement="left" aria-label="Filters">
        <DrawerBody>No filters yet.</DrawerBody>
      </Drawer>
    </Edge>
  ),
  play: async () => {
    await popupFits('dialog');
  },
};
