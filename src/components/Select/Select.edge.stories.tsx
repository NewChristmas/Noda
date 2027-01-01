import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { ListBoxItem } from '../ListBox/ListBox';
import { Select } from './Select';

const meta = { title: 'Selection/Select', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Select label={long.label} description={long.text} defaultValue="a">
        <ListBoxItem id="a">{long.text}</ListBoxItem>
      </Select>
      <Select label="Option with a description" defaultValue="a">
        <ListBoxItem id="a" description={long.text}>
          {long.label}
        </ListBoxItem>
      </Select>
      <Select label="Many values" selectionMode="multiple" defaultValue={['a', 'b', 'c']}>
        <ListBoxItem id="a">{long.label}</ListBoxItem>
        <ListBoxItem id="b">{long.word}</ListBoxItem>
        <ListBoxItem id="c">Short</ListBoxItem>
      </Select>
    </Edge>
  ),
};
