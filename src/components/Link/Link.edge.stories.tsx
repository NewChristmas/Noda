import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { CaretRight } from 'lucevias';
import { Link } from './Link';

const meta = { title: 'Navigation/Link', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

const words = long.word + long.word;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <div>
        <Link href="#">{words}</Link>
      </div>
      <p className="text-p2">
        {long.label}:{' '}
        <Link href="#" underline>
          {long.text}
          <Link.Icon>
            <CaretRight />
          </Link.Icon>
        </Link>
      </p>
      <p className="text-p2">
        <Link href="#" underline="animated">
          {long.text}
        </Link>
      </p>
      <div>
        <Link href="#" size="lg" hoverEffect="roll">
          {long.text}
        </Link>
      </div>
    </Edge>
  ),
};
