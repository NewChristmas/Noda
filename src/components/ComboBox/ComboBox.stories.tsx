import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { opened } from '../../../.storybook/opened';
import type { Key } from 'react-aria-components';
import { MagnifyingGlass } from 'lucevias';
import { ListBoxItem, ListBoxSection } from '../ListBox/ListBox';
import { ComboBox } from './ComboBox';
import { expect, fn, screen, userEvent, within, type Mock } from 'storybook/test';

// The list opens a moment after mount: wait for it, so axe checks it open.
const listOpen = async () => {
  await opened('listbox');
};

const meta = {
  title: 'Selection/Combo Box',
  component: ComboBox,
  args: {
    label: 'Recipient bank',
    placeholder: 'Search banks',
    variant: 'outline',
    size: 'md',
    showToggle: true,
    showClear: true,
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['outline', 'filled', 'underlined'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    menuTrigger: { control: 'inline-radio', options: ['focus', 'input', 'manual'] },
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
type Story = StoryObj; // loose: ComboBox is generic

const options = (
  <>
    <ListBoxItem id="sunrise">Sunrise Savings</ListBoxItem>
    <ListBoxItem id="sunset">Sunset Bank</ListBoxItem>
    <ListBoxItem id="harbour">Harbour Bank</ListBoxItem>
    <ListBoxItem id="oak">Oak Street Bank</ListBoxItem>
    <ListBoxItem id="old" isDisabled>
      Closed bank
    </ListBoxItem>
  </>
);

export const Playground: Story = { render: (args) => <ComboBox {...args}>{options}</ComboBox> };

export const Open: Story = {
  args: { defaultInputValue: 'Sun', defaultOpen: true, autoFocus: true },
  play: listOpen,
  render: (args) => <ComboBox {...args}>{options}</ComboBox>,
};
export const Filled: Story = {
  args: { variant: 'filled', defaultInputValue: 'Harbour Bank' },
  render: (args) => <ComboBox {...args}>{options}</ComboBox>,
};
export const Underlined: Story = {
  args: { variant: 'underlined' },
  render: (args) => <ComboBox {...args}>{options}</ComboBox>,
};
export const Small: Story = { args: { size: 'sm' }, render: (args) => <ComboBox {...args}>{options}</ComboBox> };
export const Large: Story = {
  args: { size: 'lg', defaultInputValue: 'Oak Street Bank' },
  render: (args) => <ComboBox {...args}>{options}</ComboBox>,
};
export const StartIcon: Story = {
  args: { startContent: <MagnifyingGlass /> },
  render: (args) => <ComboBox {...args}>{options}</ComboBox>,
};
export const Description: Story = {
  args: { description: 'Funds arrive within one day.' },
  render: (args) => <ComboBox {...args}>{options}</ComboBox>,
};
export const Disabled: Story = {
  args: { isDisabled: true, defaultInputValue: 'Harbour Bank' },
  render: (args) => <ComboBox {...args}>{options}</ComboBox>,
};
export const Invalid: Story = {
  args: { isInvalid: true, errorMessage: 'Choose a bank from the list.' },
  render: (args) => <ComboBox {...args}>{options}</ComboBox>,
};
export const CustomValue: Story = {
  args: { allowsCustomValue: true, description: 'Type any bank name.' },
  render: (args) => <ComboBox {...args}>{options}</ComboBox>,
};

export const Empty: Story = {
  args: {
    defaultInputValue: 'Northern',
    defaultOpen: true,
    autoFocus: true,
    listBoxProps: { emptyLabel: 'No banks match “Northern”' },
  },
  render: (args) => <ComboBox {...args}>{options}</ComboBox>,
};
export const Loading: Story = {
  args: { defaultOpen: true, autoFocus: true, listBoxProps: { isLoading: true } },
  play: listOpen,
  render: (args) => <ComboBox {...args}>{[]}</ComboBox>,
};

export const Sections: Story = {
  args: { defaultOpen: true, autoFocus: true },
  play: listOpen,
  render: (args) => (
    <ComboBox {...args}>
      <ListBoxSection title="Near you">
        <ListBoxItem id="sunrise">Sunrise Savings</ListBoxItem>
        <ListBoxItem id="harbour">Harbour Bank</ListBoxItem>
      </ListBoxSection>
      <ListBoxSection title="Online banks">
        <ListBoxItem id="sunset">Sunset Bank</ListBoxItem>
      </ListBoxSection>
    </ComboBox>
  ),
};

export const Controlled: Story = {
  render: (args) => {
    const [key, setKey] = useState<Key | null>('harbour');
    return (
      <ComboBox {...args} selectedKey={key} onSelectionChange={setKey}>
        {options}
      </ComboBox>
    );
  },
};

/** With text in the field, Clear takes the place of the toggle, and a press on the field opens the whole list. */
export const ClearInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { defaultSelectedKey: 'harbour' },
  render: (args) => <ComboBox {...args}>{options}</ComboBox>,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox', { name: 'Recipient bank' });
    await expect(canvas.queryByRole('button', { name: /^Show options/ })).toBeNull();
    await userEvent.click(input);
    const list = within(await screen.findByRole('listbox'));
    await expect(list.getAllByRole('option')).toHaveLength(5);
    await userEvent.click(list.getByRole('option', { name: 'Oak Street Bank' }));
    await expect(input).toHaveValue('Oak Street Bank');
    await userEvent.click(canvas.getByRole('button', { name: 'Clear' }));
    await expect(input).toHaveValue('');
    await expect(input).toHaveFocus();
    // The list opens again for another choice.
    await screen.findByRole('listbox');
    await userEvent.keyboard('{Escape}');
    await expect(await canvas.findByRole('button', { name: /^Show options/ })).toBeVisible();
    await expect(canvas.queryByRole('button', { name: 'Clear' })).toBeNull();
  },
};

/** Nothing can be cleared in these, so the toggle stays. */
export const ToggleStays: Story = {
  render: (args) => (
    <div className="flex flex-col gap-16">
      <ComboBox {...args} label="Without Clear" showClear={false} defaultSelectedKey="harbour">
        {options}
      </ComboBox>
      <ComboBox {...args} label="Disabled" isDisabled defaultSelectedKey="harbour">
        {options}
      </ComboBox>
    </div>
  ),
};

export const ComboBoxInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onSelectionChange: fn() },
  render: (args) => <ComboBox {...args}>{options}</ComboBox>,
  play: async ({ canvasElement, args }) => {
    const input = within(canvasElement).getByRole('combobox', { name: 'Recipient bank' });
    await userEvent.type(input, 'Sun');
    const listbox = await screen.findByRole('listbox');
    await expect(within(listbox).getAllByRole('option')).toHaveLength(2);
    await userEvent.click(within(listbox).getByRole('option', { name: 'Sunset Bank' }));
    await expect(input).toHaveValue('Sunset Bank');
    await expect((args as { onSelectionChange: Mock }).onSelectionChange).toHaveBeenLastCalledWith('sunset');
  },
};
