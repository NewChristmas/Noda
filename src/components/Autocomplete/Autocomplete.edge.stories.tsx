import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long, popupFits, smallPhone } from '../../../.storybook/edge';
import { ListBoxItem } from '../ListBox/ListBox';
import { Autocomplete } from './Autocomplete';

const meta = { title: 'Selection/Autocomplete', tags: ['!dev', '!autodocs'] } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Autocomplete label={long.label} description={long.text} defaultInputValue={long.text}>
        <ListBoxItem id="a">Lisbon</ListBoxItem>
      </Autocomplete>
      <Autocomplete label={long.label} isInvalid errorMessage={long.text} defaultInputValue={long.word}>
        <ListBoxItem id="a">Lisbon</ListBoxItem>
      </Autocomplete>
      <Autocomplete label="Long placeholder" placeholder={long.text}>
        <ListBoxItem id="a">Lisbon</ListBoxItem>
      </Autocomplete>
    </Edge>
  ),
  play: fits,
};

/** Nothing found, with a long word in the message. */
export const OpenEdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <Autocomplete
        label="City"
        defaultOpen
        items={[]}
        defaultInputValue={long.word}
        emptyContent={`No cities found for ${long.word}. Check the spelling.`}
      >
        {() => <ListBoxItem>City</ListBoxItem>}
      </Autocomplete>
    </Edge>
  ),
  play: async () => {
    await popupFits('listbox');
  },
};
