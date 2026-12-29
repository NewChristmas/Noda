import type { Meta, StoryObj } from '@storybook/react-vite';
import { Diamond } from 'lucevias';
import { HoloCard } from './HoloCard';

const meta = {
  title: 'Data Display/Holo Card',
  component: HoloCard,
  args: { maxTilt: 14, hoverScale: 1.05, tiltOnTouch: false, orientation: 'portrait', children: null },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['portrait', 'landscape'] },
    gradient: { control: 'text' },
    patternSrc: { control: 'text' },
    maxTilt: { control: { type: 'range', min: 0, max: 30, step: 1 } },
    hoverScale: { control: { type: 'range', min: 1, max: 1.2, step: 0.01 } },
    children: { control: false },
  },
} satisfies Meta<typeof HoloCard>;
export default meta;
type Story = StoryObj<typeof meta>;

const face = 'linear-gradient(135deg, #0f172a 0%, #1e293b 45%, #0f172a 100%)';
const aurora =
  'radial-gradient(120% 80% at 20% 100%, #8b5cf6 0%, transparent 60%), radial-gradient(100% 70% at 100% 70%, #2563eb 0%, transparent 60%), #0f172a';
const grid =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48'><path d='M48 0H0V48' fill='none' stroke='white' stroke-width='1'/></svg>";

const meta2 = (
  <div className="absolute inset-0 z-2 flex flex-col p-32 text-center">
    <Diamond aria-hidden className="mx-auto size-24 opacity-70" />
    <h3 className="mt-auto font-heading text-h5">Aleksey Kolesnikov</h3>
    <p className="mt-4 mb-auto text-p3 text-(--noda-neutral-300)">Lifetime member since 2026</p>
    <dl className="flex justify-between text-left text-c2">
      <div>
        <dt className="text-(--noda-neutral-400)">Joined</dt>
        <dd>Mar 12, 2026</dd>
      </div>
      <div className="text-right">
        <dt className="text-(--noda-neutral-400)">Member</dt>
        <dd>#0999</dd>
      </div>
    </dl>
  </div>
);

export const Playground: Story = {
  args: { gradient: face },
  render: (args) => (
    <HoloCard {...args} aria-label="Membership card">
      <HoloCard.Shader />
      <HoloCard.Pattern />
      <HoloCard.Inset />
      <HoloCard.Shine />
      {meta2}
    </HoloCard>
  ),
};

export const Membership: Story = { ...Playground };

/** `HoloCard.Shader` paints the Velour background behind the content. Move the pointer over the card to stir the colours; click to twist them. */
export const Shader: Story = {
  args: { gradient: face },
  render: (args) => (
    <div className="flex flex-wrap gap-24">
      <HoloCard {...args} aria-label="Shader card">
        <HoloCard.Shader />
        <HoloCard.Inset />
        <HoloCard.Shine />
        {meta2}
      </HoloCard>
      <HoloCard {...args} aria-label="Shader card, warm">
        <HoloCard.Shader colors={['#3a0d1e', '#c2410c', '#7c2d92']} stir={0.7} />
        <HoloCard.Shine />
        {meta2}
      </HoloCard>
    </div>
  ),
};

export const Credit: Story = {
  args: { orientation: 'landscape', gradient: face },
  render: (args) => (
    <HoloCard {...args} aria-label="Payment card">
      <HoloCard.Shader colors={['#0b1530', '#2563eb', '#0e7490']} />
      <HoloCard.Shine />
      <div className="absolute inset-0 z-2 flex flex-col justify-between p-24">
        <div className="flex justify-between text-c2">
          <span>Perfect Bank</span>
          <span>PLATINUM</span>
        </div>
        <p className="text-h5 font-heading tabular-nums">4242 •••• •••• 0999</p>
        <div className="flex justify-between text-c2">
          <span>Aleksey Kolesnikov</span>
          <span>09/29</span>
        </div>
      </div>
    </HoloCard>
  ),
};

export const Gradient: Story = {
  args: { gradient: aurora },
  render: (args) => (
    <HoloCard {...args} aria-label="Gradient card">
      <HoloCard.Shine />
      {meta2}
    </HoloCard>
  ),
};

export const Pattern: Story = {
  args: { gradient: '#0b1220', patternSrc: grid },
  render: (args) => (
    <HoloCard {...args} aria-label="Pattern card">
      <HoloCard.Pattern />
      <HoloCard.Inset />
      <HoloCard.Shine />
      {meta2}
    </HoloCard>
  ),
};
