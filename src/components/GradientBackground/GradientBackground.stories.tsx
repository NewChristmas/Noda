import type { Meta, StoryObj } from '@storybook/react-vite';
import { GradientBackground } from './GradientBackground';

const meta = {
  title: 'Backgrounds/Gradient Background',
  component: GradientBackground,
  args: {
    variant: 'lagoon',
    speed: 20,
    intensity: 0.75,
    fade: 1,
    paused: false,
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['lagoon', 'iris', 'apricot', 'floor'] },
    speed: { control: { type: 'range', min: 0, max: 60, step: 1 } },
    intensity: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    fade: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    dpr: { control: { type: 'range', min: 0.5, max: 2, step: 0.25 } },
    colors: { control: 'object' },
    backgroundColor: { control: 'text' },
    children: { control: false },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof GradientBackground>;
export default meta;
type Story = StoryObj<typeof meta>;

const w = 'w-[min(100vw,920px)]';
const tile = 'h-200 rounded-(--shape-card-container)';

export const Playground: Story = {
  render: (args) => <GradientBackground {...args} className={`h-560 ${w}`} />,
};

/** Four palettes share one structure; Floor lays the colour along the bottom edge. */
export const Variants: Story = {
  render: (args) => (
    <div className={`grid ${w} grid-cols-2 gap-16 p-16 md:grid-cols-4`}>
      <GradientBackground {...args} variant="lagoon" className={tile} />
      <GradientBackground {...args} variant="iris" className={tile} />
      <GradientBackground {...args} variant="apricot" className={tile} />
      <GradientBackground {...args} variant="floor" className={tile} />
    </div>
  ),
};

/** A hero: the colour stays low, the text sits on the calm top. */
export const WithContent: Story = {
  render: (args) => (
    <GradientBackground {...args} className={`flex h-480 ${w} flex-col items-center gap-16 px-24 pt-80 text-center`}>
      <h2 className="font-heading text-h2 text-(--text-color-primary)">Money that moves with you</h2>
      <p className="max-w-480 text-p1 text-(--text-color-secondary)">
        Open an account in minutes and keep every card, saving and transfer in one place.
      </p>
    </GradientBackground>
  ),
};
