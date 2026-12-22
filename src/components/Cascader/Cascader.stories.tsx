import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Key } from 'react-aria-components';
import { Cascader, type CascaderOption } from './Cascader';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';

const options: CascaderOption[] = [
  {
    id: 'ru',
    label: 'Russia',
    children: [
      {
        id: 'msk',
        label: 'Moscow',
        children: [
          { id: 'tverskaya', label: 'Tverskaya st., 12' },
          { id: 'arbat', label: 'Arbat st., 4' },
          { id: 'leninsky', label: 'Leninsky ave., 30', isDisabled: true },
        ],
      },
      { id: 'spb', label: 'Saint Petersburg', children: [{ id: 'nevsky', label: 'Nevsky ave., 18' }] },
      { id: 'kzn', label: 'Kazan' },
    ],
  },
  {
    id: 'kz',
    label: 'Kazakhstan',
    children: [
      { id: 'ala', label: 'Almaty' },
      { id: 'ast', label: 'Astana' },
    ],
  },
  { id: 'am', label: 'Armenia', isDisabled: true },
];

const meta = {
  title: 'Selection/Cascader',
  component: Cascader,
  args: {
    options,
    label: 'Branch',
    placeholder: 'Select a branch',
    size: 'md',
    variant: 'outline',
    expandTrigger: 'hover',
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    variant: { control: 'inline-radio', options: ['outline', 'filled', 'underlined'] },
    expandTrigger: { control: 'inline-radio', options: ['hover', 'click'] },
    options: { control: false },
    value: { control: false },
    defaultValue: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="min-h-320 w-360">
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { story: { inline: false, iframeHeight: 420 } } },
} satisfies Meta<typeof Cascader>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** Docs preview: the first level open (click to expand), so the panel fits the frame. */
export const Preview: Story = { args: { expandTrigger: 'click', defaultOpen: true } };
export const Open: Story = { args: { defaultOpen: true, defaultValue: ['ru', 'msk', 'tverskaya'] } };
export const Selected: Story = {
  args: { defaultValue: ['ru', 'msk', 'tverskaya'], description: 'Shown as the full path.' },
};
export const ClickToExpand: Story = { args: { expandTrigger: 'click', defaultOpen: true } };
export const Small: Story = { args: { size: 'sm', defaultValue: ['kz', 'ala'] } };
export const Large: Story = { args: { size: 'lg', defaultValue: ['kz', 'ala'] } };
export const Filled: Story = { args: { variant: 'filled', defaultValue: ['kz', 'ala'] } };
export const Disabled: Story = { args: { isDisabled: true, defaultValue: ['kz', 'ala'] } };
export const Invalid: Story = { args: { isInvalid: true, errorMessage: 'Choose a branch.' } };

export const Controlled: Story = {
  render: (args) => {
    const [path, setPath] = useState<Key[]>(['kz', 'ast']);
    return <Cascader {...args} value={path} onChange={setPath} />;
  },
};

export const CascaderInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { expandTrigger: 'click', onChange: fn() },
  play: async ({ canvasElement, args }) => {
    const trigger = within(canvasElement).getByRole('button', { name: /Branch|Select a branch/ });
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByText('Russia'));
    await userEvent.click(await screen.findByText('Moscow'));
    await userEvent.click(await screen.findByText('Arbat st., 4'));
    await expect(args.onChange).toHaveBeenLastCalledWith(['ru', 'msk', 'arbat']);
    await waitFor(() => expect(trigger).toHaveTextContent(/Arbat st\., 4/));
  },
};
