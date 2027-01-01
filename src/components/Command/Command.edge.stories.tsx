import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, long, popupFits, smallPhone } from '../../../.storybook/edge';
import { CreditCard } from 'lucevias';
import { Kbd } from '../Kbd/Kbd';
import { Command } from './Command';

const meta = { title: 'Overlays/Command', tags: ['!dev', '!autodocs'] } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <Command isOpen>
        <Command.Input placeholder={long.text} />
        <Command.List>
          <Command.Group title={long.word + long.word}>
            <Command.Item icon={<CreditCard />} shortcut={<Kbd>⌘ ⇧ T</Kbd>}>
              {long.text}
            </Command.Item>
            <Command.Item>{long.word}</Command.Item>
          </Command.Group>
          {Array.from({ length: 30 }, (_, i) => (
            <Command.Item key={i}>{`Open account ${i + 1}`}</Command.Item>
          ))}
        </Command.List>
      </Command>
    </Edge>
  ),
  play: async () => {
    await popupFits('dialog');
  },
};

export const EmptyOpenEdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <Command isOpen defaultInputValue={long.word + long.word}>
        <Command.Input />
        <Command.List emptyTitle={`Nothing found for ${long.word + long.word}`}>
          <Command.Item>Pay a bill</Command.Item>
        </Command.List>
      </Command>
    </Edge>
  ),
  play: async () => {
    await popupFits('dialog');
  },
};
