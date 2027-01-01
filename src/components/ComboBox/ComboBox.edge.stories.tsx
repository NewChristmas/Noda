import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long, popupFits, smallPhone } from '../../../.storybook/edge';
import { ListBoxItem } from '../ListBox/ListBox';
import { ComboBox } from './ComboBox';

const meta = { title: 'Selection/Combo Box', tags: ['!dev', '!autodocs'] } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <ComboBox label={long.label} description={long.text} defaultInputValue={long.text}>
        <ListBoxItem id="a">Rent</ListBoxItem>
      </ComboBox>
      <ComboBox label={long.word} isInvalid isRequired errorMessage={long.text} defaultInputValue={long.word}>
        <ListBoxItem id="a">Rent</ListBoxItem>
      </ComboBox>
      <ComboBox label="Long placeholder" placeholder={long.text}>
        <ListBoxItem id="a">Rent</ListBoxItem>
      </ComboBox>
      <div className="w-120">
        <ComboBox size="sm" label="Narrow" placeholder="Choose an account">
          <ListBoxItem id="a">Rent</ListBoxItem>
        </ComboBox>
      </div>
    </Edge>
  ),
  play: fits,
};

export const OpenEdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <ComboBox label="Account" defaultOpen>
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
      </ComboBox>
    </Edge>
  ),
  play: async () => {
    await popupFits('listbox');
  },
};
