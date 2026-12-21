import type { Meta, StoryObj } from '@storybook/react-vite';
import { Lacquer } from './Lacquer';

const meta = {
  title: 'Backgrounds/Lacquer',
  component: Lacquer,
  args: {
    color1: '#3f1fe0',
    color2: '#8c84ff',
    backgroundColor: '#000000',
    speed: 0.2,
    frequency: 0.5,
    intensity: 3,
    complexity: 0.5,
    sharpness: 0.8,
    sheen: 0,
    depth: 0.15,
    grain: 0.15,
    grainSize: 1,
    opacity: 1,
    interactive: true,
    stir: 1,
    radius: 0.3,
    pointerLight: 0,
    paused: false,
  },
  argTypes: {
    color1: { control: 'color' },
    color2: { control: 'color' },
    backgroundColor: { control: 'color' },
    speed: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
    frequency: { control: { type: 'range', min: 0, max: 2, step: 0.05 } },
    intensity: { control: { type: 'range', min: 0.5, max: 6, step: 0.1 } },
    complexity: { control: { type: 'range', min: 0, max: 1.5, step: 0.05 } },
    sharpness: { control: { type: 'range', min: 0.1, max: 3, step: 0.05 } },
    sheen: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    depth: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    grain: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
    grainSize: { control: { type: 'range', min: 0.5, max: 4, step: 0.1 } },
    opacity: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    stir: { control: { type: 'range', min: 0, max: 3, step: 0.05 } },
    radius: { control: { type: 'range', min: 0.05, max: 1, step: 0.01 } },
    pointerLight: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    dpr: { control: { type: 'range', min: 0.5, max: 2, step: 0.25 } },
    pointerScope: { control: false },
    children: { control: false },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Lacquer>;
export default meta;
type Story = StoryObj<typeof meta>;

const w = 'w-[min(100vw,920px)]';

export const Playground: Story = {
  render: (args) => <Lacquer {...args} aria-label="Lacquer background" role="img" className={`h-560 ${w}`} />,
};

/** Any two colours: keep the first deeper than the second. */
export const Colours: Story = {
  render: (args) => (
    <div className={`grid ${w} grid-cols-2 gap-16 p-16 md:grid-cols-3`}>
      {[
        ['#4f2bff', '#8a80ff'],
        ['#0e7490', '#67e8f9'],
        ['#be123c', '#fda4af'],
        ['#15803d', '#bef264'],
        ['#c2410c', '#fed7aa'],
        ['#404040', '#f5f5f5'],
      ].map(([a, b]) => (
        <Lacquer key={a} {...args} color1={a} color2={b} className="h-200 rounded-(--shape-card-container)" />
      ))}
    </div>
  ),
};

/** Fewer, broader ribbons or a dense, glossy marble. */
export const Variants: Story = {
  render: (args) => (
    <div className={`grid ${w} grid-cols-2 gap-16 p-16 md:grid-cols-4`}>
      <Lacquer {...args} frequency={0.15} className="h-200 rounded-(--shape-card-container)" />
      <Lacquer {...args} frequency={1.2} complexity={1} className="h-200 rounded-(--shape-card-container)" />
      <Lacquer {...args} sheen={0.8} depth={0.5} className="h-200 rounded-(--shape-card-container)" />
      <Lacquer {...args} sharpness={2.5} intensity={1.6} grain={0} className="h-200 rounded-(--shape-card-container)" />
    </div>
  ),
};

/** Content sits on top. */
export const WithContent: Story = {
  render: (args) => (
    <Lacquer {...args} className={`flex h-480 ${w} items-end p-48`}>
      <div className="max-w-480 text-(--noda-neutral-50)">
        <h2 className="font-heading text-h3">Liquid colour behind your content</h2>
        <p className="mt-8 text-p2 text-(--noda-neutral-300)">Move the pointer to stir the ribbons.</p>
      </div>
    </Lacquer>
  ),
};
