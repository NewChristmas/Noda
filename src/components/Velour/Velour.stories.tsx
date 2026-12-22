import type { Meta, StoryObj } from '@storybook/react-vite';
import { Velour, velourPalettes } from './Velour';

const palettes = Object.keys(velourPalettes);

const meta = {
  title: 'Backgrounds/Velour',
  component: Velour,
  args: {
    colors: 'ember',
    type: 'linear',
    angle: 55,
    bands: 1,
    softness: 1,
    flow: 0.8,
    scale: 1,
    speed: 1,
    silk: 0.35,
    grain: 0,
    grainSize: 1.2,
    grainAnimated: true,
    contrast: 1,
    saturation: 0.8,
    variation: 0,
    interactive: true,
    stir: 0.55,
    swirl: true,
    intro: true,
    light: false,
    paused: false,
  },
  argTypes: {
    colors: { control: 'select', options: palettes },
    type: { control: 'inline-radio', options: ['linear', 'radial'] },
    angle: { control: { type: 'range', min: 0, max: 360, step: 1 } },
    bands: { control: { type: 'range', min: 1, max: 8, step: 1 } },
    softness: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    flow: { control: { type: 'range', min: 0, max: 3, step: 0.05 } },
    scale: { control: { type: 'range', min: 0.25, max: 3, step: 0.05 } },
    speed: { control: { type: 'range', min: 0, max: 3, step: 0.05 } },
    silk: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    grain: { control: { type: 'range', min: 0, max: 0.5, step: 0.01 } },
    grainSize: { control: { type: 'range', min: 0.5, max: 4, step: 0.1 } },
    contrast: { control: { type: 'range', min: 0.2, max: 2, step: 0.05 } },
    saturation: { control: { type: 'range', min: 0, max: 2, step: 0.05 } },
    variation: { control: { type: 'range', min: 0, max: 10, step: 1 } },
    stir: { control: { type: 'range', min: 0, max: 2, step: 0.05 } },
    dpr: { control: { type: 'range', min: 0.5, max: 2, step: 0.25 } },
    children: { control: false },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Velour>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Velour {...args} aria-label="Velour background" role="img" className="h-560 w-[min(100vw,920px)]" />
  ),
};

/** Five built-in palettes. Pass any 2–8 colours instead, base first. */
export const Palettes: Story = {
  args: { intro: false },
  render: (args) => (
    <div className="grid w-[min(100vw,920px)] grid-cols-2 gap-16 p-16 md:grid-cols-3">
      {palettes.map((name) => (
        <Velour
          key={name}
          {...args}
          colors={name as keyof typeof velourPalettes}
          className="h-200 rounded-(--shape-card-container)"
        >
          <span className="absolute bottom-12 left-16 text-c1 text-(--noda-neutral-50)">{name}</span>
        </Velour>
      ))}
      <Velour {...args} light className="h-200 rounded-(--shape-card-container)">
        <span className="absolute bottom-12 left-16 text-c1 text-(--noda-neutral-900)">ember, light</span>
      </Velour>
    </div>
  ),
};

/** Bands and a radial type turn the soft gradient into ribbons and rings; grain adds film texture. */
export const Variants: Story = {
  args: { intro: false },
  render: (args) => (
    <div className="grid w-[min(100vw,920px)] grid-cols-2 gap-16 p-16 md:grid-cols-4">
      <Velour {...args} bands={3} silk={0.7} className="h-200 rounded-(--shape-card-container)" />
      <Velour {...args} type="radial" colors="dusk" className="h-200 rounded-(--shape-card-container)" />
      <Velour {...args} flow={2.2} colors="lagoon" className="h-200 rounded-(--shape-card-container)" />
      <Velour {...args} grain={0.12} softness={0.3} colors="moss" className="h-200 rounded-(--shape-card-container)" />
    </div>
  ),
};

/** Content sits on top; keep text on the deep end of the gradient for contrast. */
export const WithContent: Story = {
  render: (args) => (
    <Velour {...args} className="flex h-480 w-[min(100vw,920px)] items-end p-48">
      <div className="max-w-480 text-(--noda-neutral-50)">
        <h2 className="font-heading text-h3">Made to sit behind real content</h2>
        <p className="mt-8 text-p2 text-(--noda-neutral-300)">
          Move the pointer to stir the colours, click to twist them.
        </p>
      </div>
    </Velour>
  ),
};
