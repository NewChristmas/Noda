import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long, popupFits, smallPhone } from '../../../.storybook/edge';
import { ColorPicker } from './ColorPicker';

const swatches = Array.from({ length: 30 }, (_, i) => `hsl(${i * 12}, 70%, 45%)`);

const meta = { title: 'Color/Color Picker', tags: ['!dev', '!autodocs'] } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <ColorPicker label={long.label} description={long.text} defaultValue="#ffffff" />
      <ColorPicker label={long.word} isRequired isInvalid errorMessage={long.text} defaultValue="#00000000" />
      <ColorPicker label="Narrow" size="lg" className="w-120" />
    </Edge>
  ),
  play: fits,
};

/** Thirty presets and a note: the panel is taller than the screen and scrolls. */
export const OpenEdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <ColorPicker label="Brand color" defaultOpen defaultValue="#ffffff00" swatches={swatches}>
        <p className="text-p3 text-secondary">{long.text}</p>
      </ColorPicker>
    </Edge>
  ),
  play: async () => {
    await popupFits('dialog');
  },
};
