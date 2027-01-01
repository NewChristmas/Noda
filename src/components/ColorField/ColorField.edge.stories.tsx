import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { ColorField } from './ColorField';

const meta = { title: 'Color/Color Field', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <ColorField label={long.label} description={long.text} defaultValue="#ffffff" />
      <ColorField label={long.word + long.word} isRequired isInvalid errorMessage={long.text} />
      <ColorField label="Long placeholder" placeholder={long.text} />
      <ColorField label="Own width" className="w-full" defaultValue="#000000" description={long.word} />
      <ColorField label="Narrow" size="lg" className="w-120" defaultValue="#0a6cd6" />
    </Edge>
  ),
};
