import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import placeholder from '../../../.storybook/assets/placeholder.jpg';
import { Image } from './Image';

const meta = { title: 'Data Display/Image', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Image src={placeholder} alt="" overlay aspectRatio="16/9">
        <h3 className="font-heading text-h4">{long.word}</h3>
        <p className="text-p2">{long.text}</p>
      </Image>
      <div className="flex items-start gap-8">
        <Image src={placeholder} alt="Receipt" aspectRatio="1/1" wrapperClassName="max-w-24" radius="4px" />
        <Image
          state="error"
          alt="Receipt that did not load"
          aspectRatio="1/1"
          wrapperClassName="max-w-24"
          radius="4px"
        />
        <Image state="loading" alt="" aspectRatio="1/1" wrapperClassName="max-w-24" radius="4px" />
        <Image state="error" alt={long.text} aspectRatio="9/16" wrapperClassName="max-w-80" />
      </div>
      <Image alt="No address" aspectRatio="2/1" state="error" />
    </Edge>
  ),
};
