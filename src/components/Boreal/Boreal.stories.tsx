import type { Meta, StoryObj } from '@storybook/react-vite';
import { Boreal } from './Boreal';

const meta = {
  title: 'Backgrounds/Boreal',
  component: Boreal,
  args: {
    scale: 3.5,
    speed: 0.3,
    movementX: -2,
    movementY: -3,
    fade: 0.75,
    bloom: 2,
    brightness: 0.8,
    saturation: 1,
    backgroundColor: '#0a0a0a',
    skyColor: '#1b1440',
    skyColor2: '#0d2230',
    curtains: 0,
    stars: 0,
    grain: 0,
    interactive: true,
    glow: 0.5,
    warp: 0.5,
    radius: 0.3,
    paused: false,
  },
  argTypes: {
    scale: { control: { type: 'range', min: 0.5, max: 8, step: 0.1 } },
    speed: { control: { type: 'range', min: 0, max: 2, step: 0.01 } },
    movementX: { control: { type: 'range', min: -6, max: 6, step: 0.1 } },
    movementY: { control: { type: 'range', min: -6, max: 6, step: 0.1 } },
    fade: { control: { type: 'range', min: 0, max: 2, step: 0.05 } },
    bloom: { control: { type: 'range', min: 0, max: 4, step: 0.05 } },
    brightness: { control: { type: 'range', min: 0, max: 2, step: 0.05 } },
    saturation: { control: { type: 'range', min: 0, max: 2, step: 0.05 } },
    backgroundColor: { control: 'color' },
    skyColor: { control: 'color' },
    skyColor2: { control: 'color' },
    curtains: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    stars: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    grain: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
    glow: { control: { type: 'range', min: 0, max: 2, step: 0.05 } },
    warp: { control: { type: 'range', min: 0, max: 2, step: 0.05 } },
    radius: { control: { type: 'range', min: 0.05, max: 1, step: 0.01 } },
    layers: { control: 'object' },
    dpr: { control: { type: 'range', min: 0.5, max: 2, step: 0.25 } },
    pointerScope: { control: false },
    children: { control: false },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Boreal>;
export default meta;
type Story = StoryObj<typeof meta>;

const w = 'w-[min(100vw,920px)]';
const tile = 'h-200 rounded-(--shape-card-container)';

export const Playground: Story = {
  render: (args) => <Boreal {...args} aria-label="Boreal background" role="img" className={`h-560 ${w}`} />,
};

/** Warm, icy and starry skies: change the layers, curtains and stars. */
export const Variants: Story = {
  render: (args) => (
    <div className={`grid ${w} grid-cols-2 gap-16 p-16 md:grid-cols-4`}>
      <Boreal {...args} className={tile} />
      <Boreal
        {...args}
        layers={[{ color: '#f97316' }, { color: '#e11d48', speed: 1.2 }, { color: '#a21caf', intensity: 0.8 }]}
        skyColor="#2a0f12"
        className={tile}
      />
      <Boreal
        {...args}
        layers={[{ color: '#38bdf8' }, { color: '#a5f3fc', speed: 1.3 }, { color: '#6366f1', intensity: 0.8 }]}
        curtains={0.7}
        className={tile}
      />
      <Boreal {...args} stars={1} bloom={1.4} className={tile} />
    </div>
  ),
};

/** Content sits on top. */
export const WithContent: Story = {
  render: (args) => (
    <Boreal {...args} className={`flex h-480 ${w} items-end p-48`}>
      <div className="max-w-480 text-(--noda-neutral-50)">
        <h2 className="font-heading text-h3">Northern light behind your content</h2>
        <p className="mt-8 text-p2 text-(--noda-neutral-300)">Move the pointer to stir and light the sky.</p>
      </div>
    </Boreal>
  ),
};
