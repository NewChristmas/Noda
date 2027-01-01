import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Kbd } from './Kbd';

const meta = { title: 'Data Display/Kbd', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <div className="flex flex-wrap gap-8">
        <Kbd>A</Kbd>
        <Kbd>Page Down</Kbd>
        <Kbd variant="light">Ctrl + Shift + Alt + Backspace</Kbd>
        <Kbd>
          <Kbd.Abbr title="Command">⌘</Kbd.Abbr>
          <Kbd.Abbr title="Shift">⇧</Kbd.Abbr>
          <Kbd.Content>Enter</Kbd.Content>
        </Kbd>
      </div>
      <p className="text-p2 text-secondary">
        To move the payment to the next business day, press <Kbd>Ctrl + Shift + Right arrow</Kbd> and confirm it.
      </p>
      <div className="flex w-120 items-center gap-8 text-p2">
        <span className="min-w-0 truncate">{long.label}</span>
        <Kbd>Page Up</Kbd>
      </div>
    </Edge>
  ),
};
