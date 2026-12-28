import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { opened } from '../../../.storybook/opened';
import { CellColor, CellSelect, CellSlider, CellSwitch, type CellVariant } from './Cell';

const meta = {
  title: 'Forms/Cell',
  component: CellSwitch,
  args: { label: 'Animations', variant: 'default', isDisabled: false },
  argTypes: { variant: { control: 'inline-radio', options: ['default', 'secondary'] } },
  render: (args) => (
    <div className="w-360">
      <CellSwitch {...args} />
    </div>
  ),
} satisfies Meta<typeof CellSwitch>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const languages = [
  { id: 'en', label: 'English' },
  { id: 'ru', label: 'Russian' },
  { id: 'de', label: 'German' },
];

export const AllTypes: StoryObj = {
  render: () => (
    <div className="flex flex-col gap-24">
      {(['default', 'secondary'] as CellVariant[]).map((variant) => (
        <div
          key={variant}
          className={`flex w-360 flex-col gap-4 rounded-24 p-16 ${variant === 'default' ? 'bg-secondary' : 'bg-primary'}`}
        >
          <CellSwitch variant={variant} label="Animations" defaultSelected />
          <CellSelect variant={variant} label="Language" options={languages} defaultSelectedKey="en" />
          <CellSlider
            variant={variant}
            label="Volume"
            defaultValue={60}
            formatOptions={{ style: 'unit', unit: 'percent' }}
          />
          <CellColor variant={variant} label="Accent color" color="#0066CC" colorName="blue" />
        </div>
      ))}
    </div>
  ),
};

export const Disabled: StoryObj = {
  render: () => (
    <div className="flex w-360 flex-col gap-4">
      <CellSwitch label="Animations" isDisabled />
      <CellSelect label="Language" options={languages} defaultSelectedKey="en" isDisabled />
      <CellSlider label="Volume" defaultValue={60} isDisabled />
      <CellColor label="Accent color" color="#0066CC" isDisabled />
    </div>
  ),
};

/** Test-only: ends with the list open, for the axe check. */
export const SelectOpenInteraction: StoryObj = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="w-360">
      <CellSelect label="Language" options={languages} defaultSelectedKey="en" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: /Language/ }));
    const list = await opened('listbox');
    await expect(within(list).getByRole('option', { name: 'English' })).toHaveAttribute('aria-selected', 'true');
  },
};
