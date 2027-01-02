import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { TextLoop } from './TextLoop';

const meta = { title: 'Animation/Text Loop', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <p className="text-p2">
        We build <TextLoop paused items={[long.text]} /> every day
      </p>
      <TextLoop paused items={[long.word + long.word]} className="text-h4" />
      <p className="text-p2">
        Nothing here: <TextLoop items={[]} />
      </p>
      <p className="text-p2">
        Numbers too: <TextLoop paused items={[0, 1]} />
      </p>
    </Edge>
  ),
};
