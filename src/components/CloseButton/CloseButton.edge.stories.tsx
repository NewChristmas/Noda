import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { CloseButton } from './CloseButton';

const meta = { title: 'Buttons/Close Button', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} className="flex items-start gap-8">
          <p className="min-w-0 flex-1 text-p2 break-words">{long.word + long.word}</p>
          <CloseButton size={size} aria-label="Close" />
          <CloseButton size={size} aria-label="Close, off" isDisabled />
        </div>
      ))}
    </Edge>
  ),
};
