import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import placeholder from '../../../.storybook/assets/placeholder.jpg';
import { Image } from '../Image/Image';
import { Carousel } from './Carousel';

const meta = { title: 'Data Display/Carousel', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

const photo = <Image src={placeholder} alt="Card" aspectRatio="16/9" />;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Carousel title={long.word + long.word}>{photo}</Carousel>
      <Carousel title={long.text}>{Array.from({ length: 40 }, () => photo)}</Carousel>
      <Carousel type="hero" aria-label="Offers">
        {Array.from({ length: 40 }, (_, i) => (
          <Image key={i} src={placeholder} alt="" aspectRatio="16/9" overlay>
            <p className="mb-24 text-p2">{long.label}</p>
          </Image>
        ))}
      </Carousel>
      <Carousel title="Nothing here yet">{null}</Carousel>
    </Edge>
  ),
};
