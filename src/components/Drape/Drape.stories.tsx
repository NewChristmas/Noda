import type { Meta, StoryObj } from '@storybook/react-vite';
import { Drape } from './Drape';

const meta = {
  title: 'Backgrounds/Drape',
  component: Drape,
  args: {
    backgroundColor: '#0a0a0a',
    speed: 1,
    scale: 2,
    distortion: 1,
    curve: 1,
    contrast: 1,
    rotation: 0,
    offsetX: 0,
    offsetY: 0,
    brightness: 1,
    complexity: 1,
    frequency: 1,
    interactive: true,
    paused: false,
  },
  argTypes: {
    colors: { control: 'object' },
    backgroundColor: { control: 'color' },
    speed: { control: { type: 'range', min: 0, max: 3, step: 0.05 } },
    scale: { control: { type: 'range', min: 0.5, max: 5, step: 0.05 } },
    distortion: { control: { type: 'range', min: 0, max: 3, step: 0.05 } },
    curve: { control: { type: 'range', min: 0, max: 6, step: 0.05 } },
    contrast: { control: { type: 'range', min: 0.2, max: 3, step: 0.05 } },
    rotation: { control: { type: 'range', min: 0, max: 360, step: 1 } },
    offsetX: { control: { type: 'range', min: -3, max: 3, step: 0.05 } },
    offsetY: { control: { type: 'range', min: -3, max: 3, step: 0.05 } },
    brightness: { control: { type: 'range', min: 0, max: 2, step: 0.05 } },
    complexity: { control: { type: 'range', min: 0.5, max: 2, step: 0.05 } },
    frequency: { control: { type: 'range', min: 0.3, max: 3, step: 0.05 } },
    dpr: { control: { type: 'range', min: 0.5, max: 2, step: 0.25 } },
    pointerScope: { control: false },
    children: { control: false },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Drape>;
export default meta;
type Story = StoryObj<typeof meta>;

const w = 'w-[min(100vw,920px)]';
const tile = 'h-200 rounded-(--shape-card-container)';

export const Playground: Story = {
  render: (args) => <Drape {...args} aria-label="Drape background" role="img" className={`h-560 ${w}`} />,
};

/** Other colours, a tighter weave and a rotated sheet. */
export const Variants: Story = {
  render: (args) => (
    <div className={`grid ${w} grid-cols-2 gap-16 p-16 md:grid-cols-4`}>
      <Drape {...args} className={tile} />
      <Drape
        {...args}
        colors={['#7c2d12', '#c2410c', '#f97316', '#fdba74', '#fb923c', '#ea580c', '#9a3412', '#7c2d12']}
        className={tile}
      />
      <Drape
        {...args}
        colors={['#064e3b', '#047857', '#10b981', '#6ee7b7', '#34d399', '#059669', '#065f46', '#064e3b']}
        frequency={2}
        className={tile}
      />
      <Drape {...args} rotation={90} distortion={2} className={tile} />
    </div>
  ),
};

/** Content sits on top. */
export const WithContent: Story = {
  render: (args) => (
    <Drape {...args} className={`flex h-480 ${w} items-end p-48`}>
      <div className="max-w-480 text-(--noda-neutral-50)">
        <h2 className="font-heading text-h3">Soft cloth behind your content</h2>
        <p className="mt-8 text-p2 text-(--noda-neutral-300)">
          The folds settle slowly; the pointer lifts them a little.
        </p>
      </div>
    </Drape>
  ),
};
