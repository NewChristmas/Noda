import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits } from '../../../.storybook/edge';
import { ColorSwatchPicker } from './ColorSwatchPicker';

const many = Array.from({ length: 30 }, (_, i) => `hsl(${i * 12}, 70%, 45%)`);
const pale = ['#ffffff', '#00000000', '#0a6cd60d', '#000000'];

const meta = { title: 'Color/Color Swatch Picker', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <ColorSwatchPicker aria-label="Many colors" size="lg" defaultValue={many[0]}>
        {many.map((color) => (
          <ColorSwatchPicker.Item key={color} color={color} />
        ))}
      </ColorSwatchPicker>
      <ColorSwatchPicker aria-label="Grid" layout="grid" size="lg" shape="square" defaultValue={many[29]}>
        {many.map((color) => (
          <ColorSwatchPicker.Item key={color} color={color} />
        ))}
      </ColorSwatchPicker>
      {pale.map((value) => (
        <ColorSwatchPicker key={value} aria-label={`Pale colors, ${value}`} defaultValue={value}>
          {pale.map((color) => (
            <ColorSwatchPicker.Item key={color} color={color} />
          ))}
        </ColorSwatchPicker>
      ))}
      <ColorSwatchPicker aria-label="One color" defaultValue="#0a6cd6">
        <ColorSwatchPicker.Item color="#0a6cd6" />
      </ColorSwatchPicker>
    </Edge>
  ),
};
