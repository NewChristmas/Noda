import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits } from '../../../.storybook/edge';
import { ColorSwatch, type ColorSwatchSize } from './ColorSwatch';

const sizes: ColorSwatchSize[] = ['sm', 'md', 'lg'];
// White, black, no color at all, hardly any, and one that looks like the page in the dark theme.
const colors = ['#ffffff', '#000000', '#00000000', '#0a6cd60d', '#0f172a'];

const meta = { title: 'Color/Color Swatch', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      {sizes.map((size) => (
        <div key={size} className="flex flex-wrap gap-8">
          {colors.map((color) => (
            <ColorSwatch key={color} size={size} color={color} />
          ))}
          {colors.map((color) => (
            <ColorSwatch key={color} size={size} color={color} shape="square" isDisabled />
          ))}
        </div>
      ))}
    </Edge>
  ),
};
