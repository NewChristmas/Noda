import type { Meta, StoryObj } from '@storybook/react-vite';
import placeholder from '../../../.storybook/assets/placeholder.jpg';
import { Image, type ImageAspectRatio } from './Image';

const ratios: ImageAspectRatio[] = ['1/1', '4/3', '3/2', '16/10', '16/9', '2/1', '3/4', '2/3', '9/16'];

const meta = {
  title: 'Data Display/Image',
  component: Image,
  args: { src: placeholder, alt: 'Mountain lake at dawn', aspectRatio: '4/3', overlay: false },
  argTypes: {
    aspectRatio: { control: 'select', options: ratios },
    state: { control: 'inline-radio', options: [undefined, 'loaded', 'loading', 'error'] },
    radius: { control: 'text' },
  },
  render: (args) => (
    <div className="w-240 max-w-full">
      <Image {...args} />
    </div>
  ),
} satisfies Meta<typeof Image>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Ratios: Story = {
  render: (args) => (
    <div className="grid w-512 max-w-full grid-cols-3 items-start gap-16">
      {ratios.map((r) => (
        <figure key={r} className="m-0 flex flex-col gap-8">
          <Image {...args} aspectRatio={r} />
          <figcaption className="text-center text-p3 text-secondary">{r}</figcaption>
        </figure>
      ))}
    </div>
  ),
};

export const States: Story = {
  render: (args) => (
    <div className="grid w-512 max-w-full grid-cols-3 gap-16">
      {(['loaded', 'loading', 'error'] as const).map((state) => (
        <div key={state}>
          <Image {...args} state={state} aspectRatio="1/1" />
        </div>
      ))}
    </div>
  ),
};

/** A real failed load: the fallback appears by itself. */
export const BrokenSource: Story = { args: { src: '/does-not-exist.jpg', alt: 'Visa card ending 4421' } };

export const WithOverlay: Story = {
  args: { overlay: true, aspectRatio: '16/9' },
  decorators: [
    (Story) => (
      <div className="w-480 max-w-full">
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <Image {...args}>
      <h3 className="font-heading text-h4">Cashback 10 % on travel</h3>
      <p className="text-p2">Pay with your card abroad until 31 May.</p>
    </Image>
  ),
};
