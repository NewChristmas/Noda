import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, long } from '../../../.storybook/edge';
import { Button } from '../Button/Button';
import { Modal, ModalBody, ModalFooter, ModalHeader } from './Modal';

const meta = { title: 'Overlays/Modal', tags: ['!dev', '!autodocs'] } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <p className="text-p2 text-primary">The page behind</p>
      <Modal isOpen>
        <ModalHeader description={long.text}>{long.label}</ModalHeader>
        <ModalBody>
          {Array.from({ length: 12 }, (_, i) => (
            <p key={i}>{long.text}</p>
          ))}
        </ModalBody>
        <ModalFooter extra={<Button variant="ghost">Learn more</Button>}>
          <Button variant="secondary">Save as template</Button>
          <Button>Confirm transfer</Button>
        </ModalFooter>
      </Modal>
    </Edge>
  ),
};
