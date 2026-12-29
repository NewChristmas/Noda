import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { opened } from '../../../.storybook/opened';
import { CreditCard } from 'lucevias';
import { ListBoxItem } from '../ListBox/ListBox';
import { Autocomplete } from './Autocomplete';

// The list opens a moment after mount: wait for it, so axe checks it open.
const listOpen = async () => {
  await opened('listbox');
};

const meta = {
  title: 'Selection/Autocomplete',
  component: Autocomplete,
  args: { label: 'Card', placeholder: 'Start typing', size: 'md', variant: 'outline', emptyContent: 'No cards match' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['outline', 'filled', 'underlined'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    children: { control: false },
    startContent: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="min-h-320 w-320">
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { story: { inline: false, iframeHeight: 420 } } },
} satisfies Meta;
export default meta;
type Story = StoryObj; // loose: Autocomplete is generic

const cards = [
  { id: 'gold', name: 'Visa Gold •• 3310', description: 'Travel' },
  { id: 'platinum', name: 'Visa Platinum •• 5520', description: 'Business' },
  { id: 'classic', name: 'Visa •• 4821', description: 'Main card' },
  { id: 'amex', name: 'Amex •• 0712', description: 'Savings' },
];

const options = cards.map((c) => (
  <ListBoxItem key={c.id} id={c.id} description={c.description}>
    {c.name}
  </ListBoxItem>
));

export const Playground: Story = { render: (args) => <Autocomplete {...args}>{options}</Autocomplete> };

export const Open: Story = {
  args: { defaultInputValue: 'Vi', defaultOpen: true, autoFocus: true },
  play: listOpen,
  render: (args) => <Autocomplete {...args}>{options}</Autocomplete>,
};
export const Empty: Story = {
  args: { defaultInputValue: 'Diners', defaultOpen: true, autoFocus: true, emptyContent: 'No cards match “Diners”' },
  play: listOpen,
  render: (args) => <Autocomplete {...args}>{options}</Autocomplete>,
};
export const Small: Story = {
  args: { size: 'sm', defaultInputValue: 'Vi', defaultOpen: true, autoFocus: true },
  play: listOpen,
  render: (args) => <Autocomplete {...args}>{options}</Autocomplete>,
};
export const Large: Story = {
  args: { size: 'lg', defaultInputValue: 'Vi', defaultOpen: true, autoFocus: true },
  play: listOpen,
  render: (args) => <Autocomplete {...args}>{options}</Autocomplete>,
};
export const StartIcon: Story = {
  args: { startContent: <CreditCard /> },
  render: (args) => <Autocomplete {...args}>{options}</Autocomplete>,
};
export const Disabled: Story = {
  args: { isDisabled: true, defaultInputValue: 'Visa' },
  render: (args) => <Autocomplete {...args}>{options}</Autocomplete>,
};
export const Invalid: Story = {
  args: { isInvalid: true, errorMessage: 'Choose a card.' },
  render: (args) => <Autocomplete {...args}>{options}</Autocomplete>,
};

/** Suggestions come from a fake server with a 600 ms delay; the popover shows a spinner meanwhile. */
export const Async: Story = {
  render: (args) => {
    const [text, setText] = useState('');
    const [items, setItems] = useState<typeof cards>([]);
    const [loading, setLoading] = useState(false);
    useEffect(() => {
      if (!text) return setItems([]);
      setLoading(true);
      const t = setTimeout(() => {
        setItems(cards.filter((c) => c.name.toLowerCase().includes(text.toLowerCase())));
        setLoading(false);
      }, 600);
      return () => clearTimeout(t);
    }, [text]);
    return (
      <Autocomplete
        {...args}
        items={items}
        inputValue={text}
        onInputChange={setText}
        isLoading={loading}
        defaultFilter={() => true}
      >
        {(c: (typeof cards)[number]) => (
          <ListBoxItem id={c.id} description={c.description}>
            {c.name}
          </ListBoxItem>
        )}
      </Autocomplete>
    );
  },
};
