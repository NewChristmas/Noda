import type { Meta, StoryObj } from '@storybook/react-vite';
import { Lumen } from './Lumen';

const meta = {
  title: 'Backgrounds/Lumen',
  component: Lumen,
  args: {
    colors: ['#ff9ffc', '#b163e9'],
    backgroundColor: '#0a0a0a',
    direction: 'down',
    expandFrom: 'center',
    revealDelay: 0,
    revealDuration: 2500,
    thickness: 3,
    glow: 1,
    spill: 1,
    reach: 1,
    intensity: 1,
    feather: 0.15,
    inset: 24,
    length: 0.9,
    mirrored: false,
    hum: 1,
    flicker: 1,
    interactive: true,
    intro: true,
    paused: false,
  },
  argTypes: {
    colors: { control: 'object' },
    backgroundColor: { control: 'color' },
    direction: { control: 'inline-radio', options: ['down', 'up', 'left', 'right'] },
    expandFrom: { control: 'inline-radio', options: ['center', 'start', 'end'] },
    revealDelay: { control: { type: 'range', min: 0, max: 3000, step: 50 } },
    revealDuration: { control: { type: 'range', min: 200, max: 6000, step: 100 } },
    thickness: { control: { type: 'range', min: 1, max: 12, step: 0.5 } },
    glow: { control: { type: 'range', min: 0, max: 3, step: 0.05 } },
    spill: { control: { type: 'range', min: 0, max: 2, step: 0.05 } },
    reach: { control: { type: 'range', min: 0.2, max: 2, step: 0.05 } },
    intensity: { control: { type: 'range', min: 0, max: 2, step: 0.05 } },
    feather: { control: { type: 'range', min: 0, max: 0.5, step: 0.01 } },
    inset: { control: { type: 'range', min: 0, max: 80, step: 1 } },
    length: { control: { type: 'range', min: 0.1, max: 1, step: 0.01 } },
    hum: { control: { type: 'range', min: 0, max: 2, step: 0.05 } },
    flicker: { control: { type: 'range', min: 0, max: 2, step: 0.05 } },
    dpr: { control: { type: 'range', min: 0.5, max: 2, step: 0.25 } },
    children: { control: false },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Lumen>;
export default meta;
type Story = StoryObj<typeof meta>;

const w = 'w-[min(100vw,920px)]';
const tile = 'h-200 rounded-(--shape-card-container)';

export const Playground: Story = {
  render: (args) => (
    <Lumen {...args} className={`flex h-560 ${w} items-end justify-center pb-64`}>
      <p className="font-heading text-[96px] leading-none font-bold tracking-tight text-black/85">Lumen</p>
    </Lumen>
  ),
};

/** Other directions, two tubes, other colours. Click a tile to ignite it again. */
export const Variants: Story = {
  render: (args) => (
    <div className={`grid ${w} grid-cols-2 gap-16 p-16 md:grid-cols-4`}>
      <Lumen {...args} direction="up" expandFrom="start" className={tile} />
      <Lumen {...args} direction="right" colors={['#7dd3fc', '#2563eb']} className={tile} />
      <Lumen {...args} mirrored colors={['#fde68a', '#f97316']} className={tile} />
      <Lumen {...args} backgroundColor="#ffffff" className={tile} />
    </div>
  ),
};

/** Content sits on top. */
export const WithContent: Story = {
  render: (args) => (
    <Lumen {...args} className={`flex h-480 ${w} items-end p-48`}>
      <div className="max-w-480 text-(--noda-neutral-50)">
        <h2 className="font-heading text-h3">Neon over your content</h2>
        <p className="mt-8 text-p2 text-(--noda-neutral-300)">Click the stage to switch the light off and on again.</p>
      </div>
    </Lumen>
  ),
};
