import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Link } from '../Link/Link';
import { StatusLine } from './StatusLine';

const meta = { title: 'Feedback/Status Line', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <StatusLine type="offline" action={<Link href="#retry">Try again</Link>}>
        {long.text}
      </StatusLine>
    </Edge>
  ),
};
