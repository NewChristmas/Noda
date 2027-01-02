import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Strand } from './Strand';

const meta = { title: 'Backgrounds/Strand', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      {/* Taller than its least height: the background grows with the content. */}
      <Strand className="flex min-h-120 items-end rounded-(--shape-card-container) p-16">
        <div className="min-w-0 text-(--noda-neutral-50)">
          <h2 className="text-h5 break-words">{long.word}</h2>
          <p className="mt-8 text-p2">{long.text}</p>
        </div>
      </Strand>
      {/* A strip and a dot. */}
      <Strand className="h-8 rounded-full" />
      <Strand className="size-24 rounded-full" />
      <Strand lines={0} className="h-64" />
      <Strand lines={200} className="h-64" />
    </Edge>
  ),
};
