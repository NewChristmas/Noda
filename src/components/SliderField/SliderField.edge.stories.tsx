import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { SliderField } from './SliderField';

const meta = { title: 'Forms/Slider Field', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <SliderField label="Minimum" defaultValue={0} />
      <SliderField label="Maximum" defaultValue={100} />
      <SliderField label="Near the edge" defaultValue={2} />
      <SliderField label={long.label} defaultValue={123456} maxValue={999999} unit="px" />
      <SliderField label="Notches" defaultValue={0} detents={11} />
      <SliderField label="Small" size="sm" defaultValue={0} />
      <SliderField label="Large" size="lg" defaultValue={0} />
    </Edge>
  ),
};
