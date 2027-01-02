import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Spinner } from './Spinner';

const meta = { title: 'Feedback/Spinner', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <div className="flex w-120 items-center gap-8 text-p2">
        <Spinner aria-label={long.text} />
        <span>{long.text}</span>
      </div>
      <div className="flex items-end gap-16">
        <Spinner size={8} />
        <Spinner size={12} color="danger" />
        <Spinner size={120} color="accent" />
      </div>
    </Edge>
  ),
};
