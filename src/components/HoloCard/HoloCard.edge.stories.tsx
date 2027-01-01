import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { HoloCard } from './HoloCard';

const meta = { title: 'Data Display/Holo Card', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      {(['landscape', 'portrait'] as const).map((orientation) => (
        <HoloCard key={orientation} orientation={orientation} aria-label="Membership card">
          <HoloCard.Inset />
          <div className="absolute inset-0 z-2 flex flex-col justify-end p-24">
            <h3 className="font-heading text-h5 break-words">{long.word}</h3>
            <p className="text-p3">{long.label}</p>
          </div>
        </HoloCard>
      ))}
    </Edge>
  ),
};
