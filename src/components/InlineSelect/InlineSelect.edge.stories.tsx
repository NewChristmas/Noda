import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long, popupFits, smallPhone } from '../../../.storybook/edge';
import { Star } from 'lucevias';
import { ListBoxItem } from '../ListBox/ListBox';
import { InlineSelect } from './InlineSelect';

const meta = { title: 'Selection/Inline Select', tags: ['!dev', '!autodocs'] } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <InlineSelect aria-label="Long value" startContent={<Star />} defaultValue="a">
        <ListBoxItem id="a">{long.text}</ListBoxItem>
      </InlineSelect>
      <InlineSelect aria-label="Many values" selectionMode="multiple" defaultValue={['a', 'b', 'c']}>
        <ListBoxItem id="a">{long.label}</ListBoxItem>
        <ListBoxItem id="b">{long.word}</ListBoxItem>
        <ListBoxItem id="c">Short</ListBoxItem>
      </InlineSelect>
      <InlineSelect aria-label="Nothing chosen" placeholder={long.text}>
        <ListBoxItem id="a">Short</ListBoxItem>
      </InlineSelect>
      <div className="w-80">
        <InlineSelect aria-label="Narrow" startContent={<Star />} defaultValue="a">
          <ListBoxItem id="a">{long.label}</ListBoxItem>
        </InlineSelect>
      </div>
      <InlineSelect aria-label="One letter" defaultValue="a">
        <ListBoxItem id="a">A</ListBoxItem>
      </InlineSelect>
    </Edge>
  ),
  play: fits,
};

export const OpenEdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <InlineSelect aria-label="Account" defaultOpen defaultValue="long">
        <ListBoxItem id="long" description={long.text}>
          {long.label}
        </ListBoxItem>
        <ListBoxItem id="word" description={long.word}>
          {long.word}
        </ListBoxItem>
        <ListBoxItem id="off" isDisabled>
          Not available in your region
        </ListBoxItem>
        {Array.from({ length: 30 }, (_, i) => (
          <ListBoxItem key={i} id={String(i)}>{`Account ${i + 1}`}</ListBoxItem>
        ))}
      </InlineSelect>
    </Edge>
  ),
  play: async () => {
    await popupFits('listbox');
  },
};
