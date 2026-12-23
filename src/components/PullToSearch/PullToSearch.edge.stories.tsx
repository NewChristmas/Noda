import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { PullToSearch } from './PullToSearch';

const meta = { title: 'Forms/Pull to Search', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <PullToSearch aria-label="Closed" searchLabel="Search, closed" className="h-120">
        <p className="m-0 p-16 text-p2 text-primary">{long.text}</p>
      </PullToSearch>
      <PullToSearch
        aria-label="Long placeholder"
        searchLabel="Search, long placeholder"
        defaultOpen
        placeholder={long.label}
        className="h-160"
      >
        <p className="m-0 p-16 text-p2 text-primary">Short</p>
      </PullToSearch>
      <PullToSearch
        aria-label="Long text"
        searchLabel="Search, long text"
        defaultOpen
        defaultValue={long.text}
        variant="outline"
        className="h-160"
      >
        <p className="m-0 p-16 text-p2 break-words text-primary">{long.word}</p>
      </PullToSearch>
      <PullToSearch aria-label="Empty" searchLabel="Search, empty" defaultOpen className="h-120" />
    </Edge>
  ),
};
