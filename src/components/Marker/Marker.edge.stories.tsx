import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { CalendarBlank } from 'lucevias';
import { Marker, MarkerContent, MarkerIcon, type MarkerVariant } from './Marker';

const meta = { title: 'AI/Marker', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      {(['default', 'separator', 'border'] as MarkerVariant[]).map((variant) => (
        <div key={variant} className="flex flex-col gap-16">
          <Marker variant={variant}>
            <MarkerIcon>
              <CalendarBlank />
            </MarkerIcon>
            <MarkerContent>{long.text}</MarkerContent>
          </Marker>
          <Marker variant={variant}>
            <MarkerContent>{long.word + long.word}</MarkerContent>
          </Marker>
          <Marker variant={variant}>
            <MarkerContent>New</MarkerContent>
          </Marker>
        </div>
      ))}
    </Edge>
  ),
};
