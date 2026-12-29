import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Key } from 'react-aria-components';
import { CreditCard } from 'lucevias';
import { ListBoxItem, ListBoxSection } from '../ListBox/ListBox';
import { Select } from './Select';
import { expect, fn, screen, userEvent, within, waitFor, type Mock } from 'storybook/test';

const meta = {
  title: 'Selection/Select',
  component: Select,
  args: {
    label: 'Account',
    placeholder: 'Select an account',
    variant: 'outline',
    size: 'md',
    labelPlacement: 'outside',
    selectionMode: 'single',
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['outline', 'filled', 'underlined'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    labelPlacement: { control: 'inline-radio', options: ['outside', 'inside'] },
    selectionMode: { control: 'inline-radio', options: ['single', 'multiple'] },
    children: { control: false },
    startContent: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="min-h-320 w-320 max-w-full">
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { story: { inline: false, iframeHeight: 420 } } },
} satisfies Meta;
export default meta;
type Story = StoryObj; // loose: Select is generic over its selection mode

const options = (
  <>
    <ListBoxItem id="visa">Visa •• 4421</ListBoxItem>
    <ListBoxItem id="amex">Amex •• 0712</ListBoxItem>
    <ListBoxItem id="savings">Savings •• 9930</ListBoxItem>
    <ListBoxItem id="old" isDisabled>
      Old card •• 0001
    </ListBoxItem>
  </>
);

export const Playground: Story = { render: (args) => <Select {...args}>{options}</Select> };

export const Open: Story = {
  args: { defaultOpen: true, defaultSelectedKey: 'visa' },
  render: (args) => <Select {...args}>{options}</Select>,
};

export const Filled: Story = {
  args: { variant: 'filled', defaultSelectedKey: 'amex' },
  render: (args) => <Select {...args}>{options}</Select>,
};
export const Underlined: Story = {
  args: { variant: 'underlined', defaultSelectedKey: 'amex' },
  render: (args) => <Select {...args}>{options}</Select>,
};
export const Small: Story = { args: { size: 'sm' }, render: (args) => <Select {...args}>{options}</Select> };
export const Large: Story = { args: { size: 'lg' }, render: (args) => <Select {...args}>{options}</Select> };
export const InsideLabel: Story = {
  args: { labelPlacement: 'inside', defaultSelectedKey: 'visa' },
  render: (args) => <Select {...args}>{options}</Select>,
};
export const StartIcon: Story = {
  args: { startContent: <CreditCard />, defaultSelectedKey: 'visa' },
  render: (args) => <Select {...args}>{options}</Select>,
};
export const Description: Story = {
  args: { description: 'Money is debited from this account.' },
  render: (args) => <Select {...args}>{options}</Select>,
};
export const Disabled: Story = {
  args: { isDisabled: true, defaultSelectedKey: 'visa' },
  render: (args) => <Select {...args}>{options}</Select>,
};
export const Invalid: Story = {
  args: { isInvalid: true, errorMessage: 'Choose an account.' },
  render: (args) => <Select {...args}>{options}</Select>,
};

export const Multiple: Story = {
  args: { selectionMode: 'multiple', defaultOpen: true, defaultValue: ['visa', 'amex', 'savings'] },
  render: (args) => <Select {...args}>{options}</Select>,
};

export const Sections: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <Select {...args}>
      <ListBoxSection title="Cards">
        <ListBoxItem id="visa">Visa •• 4421</ListBoxItem>
        <ListBoxItem id="amex">Amex •• 0712</ListBoxItem>
      </ListBoxSection>
      <ListBoxSection title="Accounts">
        <ListBoxItem id="savings">Savings •• 9930</ListBoxItem>
      </ListBoxSection>
    </Select>
  ),
};

export const Controlled: Story = {
  render: (args) => {
    const [key, setKey] = useState<Key | null>('amex');
    return (
      <Select {...args} selectedKey={key} onSelectionChange={(k) => setKey(k as Key | null)}>
        {options}
      </Select>
    );
  },
};

export const SelectInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onSelectionChange: fn() },
  render: (args) => <Select {...args}>{options}</Select>,
  play: async ({ canvasElement, args }) => {
    const trigger = within(canvasElement).getByRole('button', { name: /Account/ });
    await expect(trigger).toHaveTextContent('Select an account');
    await userEvent.click(trigger);
    const listbox = await screen.findByRole('listbox');
    await expect(within(listbox).getByRole('option', { name: /Old card/ })).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(within(listbox).getByRole('option', { name: /Amex/ }));
    await expect((args as { onSelectionChange: Mock }).onSelectionChange).toHaveBeenLastCalledWith('amex');
    await expect(trigger).toHaveTextContent('Amex •• 0712');
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
  },
};
