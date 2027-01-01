import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Star } from 'lucevias';
import { ListBox, ListBoxItem, ListBoxSection } from './ListBox';

const meta = { title: 'Selection/List Box', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <ListBox aria-label="Long texts" variant="bordered" selectionMode="single" defaultSelectedKeys={['label']}>
        <ListBoxSection title={long.text}>
          <ListBoxItem id="label" startContent={<Star />} description={long.text}>
            {long.label}
          </ListBoxItem>
          <ListBoxItem id="word" description={long.word + long.word}>
            {long.word}
          </ListBoxItem>
        </ListBoxSection>
        <ListBoxSection title={long.word + long.word}>
          <ListBoxItem id="off" isDisabled>
            Not available
          </ListBoxItem>
        </ListBoxSection>
      </ListBox>
      <ListBox
        aria-label="Several choices"
        variant="bordered"
        size="sm"
        selectionMode="multiple"
        defaultSelectedKeys="all"
      >
        <ListBoxItem id="a" description={long.text}>
          {long.label}
        </ListBoxItem>
        <ListBoxItem id="b">Short</ListBoxItem>
      </ListBox>
      <ListBox aria-label="Empty" variant="bordered" emptyLabel={`Nothing found for ${long.word + long.word}`}>
        {[]}
      </ListBox>
      <ListBox aria-label="Loading" variant="bordered" isLoading>
        {[]}
      </ListBox>
      <ListBox aria-label="Many rows" variant="bordered" className="max-h-160">
        {Array.from({ length: 30 }, (_, i) => (
          <ListBoxItem key={i} id={String(i)}>{`Account ${i + 1}`}</ListBoxItem>
        ))}
      </ListBox>
    </Edge>
  ),
};
