import type { Meta, StoryObj } from '@storybook/react-vite';
import placeholder from '../../../.storybook/assets/placeholder.jpg';
import { Card } from '../Card/Card';
import { Image } from '../Image/Image';
import { Carousel } from './Carousel';
import { expect, userEvent, waitFor, within } from 'storybook/test';

const offers = [
  ['Travel card', 'No fees abroad, 3 % cashback on hotels.'],
  ['Savings account', '8 % a year, withdraw any time.'],
  ['Premium', 'Lounge access and a personal manager.'],
  ['Cashback', 'Up to 10 % in partner shops.'],
  ['Mortgage', 'From 4.9 % with a small down payment.'],
];

const meta = {
  title: 'Data Display/Carousel',
  component: Carousel,
  args: { type: 'cards', title: 'Offers for you', navigation: true, pagination: true, children: null },
  argTypes: {
    type: { control: 'inline-radio', options: ['hero', 'cards'] },
    slidesPerView: { control: { type: 'number', step: 0.1 } },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="w-560 max-w-full">
        <Story />
      </div>
    ),
  ],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Carousel>;
export default meta;
type Story = StoryObj<typeof meta>;

const cards = offers.map(([title, text]) => (
  <Card key={title} className="h-full">
    <Image src={placeholder} alt="" aspectRatio="16/9" radius="0" />
    <Card.Body className="p-12">
      <Card.Header title={title} description={text} />
    </Card.Body>
  </Card>
));

const hero = offers.map(([title, text]) => (
  <Image key={title} src={placeholder} alt="" aspectRatio="16/9" overlay>
    <h3 className="font-heading text-h4">{title}</h3>
    <p className="text-p2">{text}</p>
  </Image>
));

export const Playground: Story = {
  render: (args) => <Carousel {...args}>{args.type === 'hero' ? hero : cards}</Carousel>,
};

export const Cards: Story = {
  render: (args) => (
    <Carousel {...args} type="cards">
      {cards}
    </Carousel>
  ),
};

export const Hero: Story = {
  args: { type: 'hero', title: undefined, 'aria-label': 'Promotions' },
  render: (args) => <Carousel {...args}>{hero}</Carousel>,
};

export const NoChrome: Story = {
  render: (args) => (
    <Carousel {...args} navigation={false} pagination={false}>
      {cards}
    </Carousel>
  ),
};

export const CarouselInteraction: Story = {
  ...Cards,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const prev = c.getByRole('button', { name: 'Previous slide' });
    const next = c.getByRole('button', { name: 'Next slide' });
    await expect(prev).toBeDisabled();
    await userEvent.click(next);
    await waitFor(() => expect(prev).toBeEnabled());
    await userEvent.click(prev);
    await waitFor(() => expect(prev).toBeDisabled());
  },
};
