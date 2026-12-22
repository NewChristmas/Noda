import type { Meta, StoryObj } from '@storybook/react-vite';
import { Strand } from './Strand';

const meta = {
  title: 'Backgrounds/Strand',
  component: Strand,
  args: {
    lines: 25,
    amplitude: 0.85,
    frequency: 4,
    stretch: 3.5,
    thickness: 0.2,
    scale: 0.6,
    speed: 0.4,
    speedVariation: 0.006,
    brightness: 1,
    glow: 0.5,
    grain: 0.5,
    grainSize: 1,
    grainRate: 0,
    startColor: '#ff4d3d',
    endColor: '#4a4dff',
    backgroundColor: '#0a0a0a',
    interactive: true,
    pull: -0.6,
    radius: 0.2,
    pointerLight: 0.3,
    paused: false,
  },
  argTypes: {
    lines: { control: { type: 'range', min: 1, max: 64, step: 1 } },
    amplitude: { control: { type: 'range', min: 0, max: 2, step: 0.05 } },
    frequency: { control: { type: 'range', min: 0.5, max: 10, step: 0.1 } },
    stretch: { control: { type: 'range', min: 0.5, max: 8, step: 0.1 } },
    thickness: { control: { type: 'range', min: 0.02, max: 1, step: 0.01 } },
    scale: { control: { type: 'range', min: 0.2, max: 1.5, step: 0.05 } },
    speed: { control: { type: 'range', min: 0, max: 2, step: 0.01 } },
    speedVariation: { control: { type: 'range', min: 0, max: 0.05, step: 0.001 } },
    brightness: { control: { type: 'range', min: 0, max: 3, step: 0.05 } },
    glow: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    grain: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
    grainSize: { control: { type: 'range', min: 0.5, max: 4, step: 0.1 } },
    grainRate: { control: { type: 'range', min: 0, max: 30, step: 1 } },
    startColor: { control: 'color' },
    endColor: { control: 'color' },
    backgroundColor: { control: 'color' },
    pull: { control: { type: 'range', min: -2, max: 2, step: 0.05 } },
    radius: { control: { type: 'range', min: 0.05, max: 1, step: 0.01 } },
    pointerLight: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    dpr: { control: { type: 'range', min: 0.5, max: 2, step: 0.25 } },
    pointerScope: { control: false },
    children: { control: false },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Strand>;
export default meta;
type Story = StoryObj<typeof meta>;

const w = 'w-[min(100vw,920px)]';
const tile = 'h-200 rounded-(--shape-card-container)';

export const Playground: Story = {
  render: (args) => <Strand {...args} aria-label="Strand background" role="img" className={`h-560 ${w}`} />,
};

/** Thin threads, a clean saturated ribbon and ink on a light page. */
export const Variants: Story = {
  render: (args) => (
    <div className={`grid ${w} grid-cols-2 gap-16 p-16 md:grid-cols-4`}>
      <Strand {...args} className={tile} />
      <Strand {...args} thickness={0.04} lines={40} grain={0} className={tile} />
      <Strand {...args} glow={0} grain={0.2} startColor="#22d3ee" endColor="#a3e635" className={tile} />
      <Strand {...args} backgroundColor="#ffffff" className={tile} />
    </div>
  ),
};

/** Content sits on top. */
export const WithContent: Story = {
  render: (args) => (
    <Strand {...args} className={`flex h-480 ${w} items-end p-48`}>
      <div className="max-w-480 text-(--noda-neutral-50)">
        <h2 className="font-heading text-h3">A ribbon of light behind your content</h2>
        <p className="mt-8 text-p2 text-(--noda-neutral-300)">Move the pointer to part the lines.</p>
      </div>
    </Strand>
  ),
};
