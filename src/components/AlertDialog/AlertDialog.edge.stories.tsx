import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, long } from '../../../.storybook/edge';
import { AlertDialog } from './AlertDialog';

const meta = { title: 'Overlays/Alert Dialog', tags: ['!dev', '!autodocs'] } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <p className="text-p2 text-primary">The page behind</p>
      <AlertDialog
        isOpen
        status="danger"
        title={long.text}
        confirmLabel="Delete the card forever"
        cancelLabel="Keep the card"
      >{`${long.text} ${long.word}${long.word}`}</AlertDialog>
    </Edge>
  ),
};
